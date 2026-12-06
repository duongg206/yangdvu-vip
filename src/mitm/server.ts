import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { MODULE_SCRIPTS } from '../generated/staticAssets.js';
import { ensureRootCa, LeafCertManager, type RootCaBundle } from './certs.js';

const MITM_LOG_PATH = path.join(process.cwd(), 'data', 'mitm-requests.log');

function logMitm(line: string): void {
  const entry = `[${new Date().toISOString()}] ${line}`;
  console.log(entry);
  try {
    fs.mkdirSync(path.dirname(MITM_LOG_PATH), { recursive: true });
    fs.appendFileSync(MITM_LOG_PATH, `${entry}\n`, 'utf8');
  } catch {}
}

interface CompiledScripts {
  revenuecat: vm.Script;
  rcUs: vm.Script;
  aiCatalog: vm.Script;
  badgeLocal: vm.Script;
}

const DNS_CACHE = new Map<string, { ip: string; expiresAt: number }>();

function compileScripts(): CompiledScripts {
  return {
    revenuecat: new vm.Script(MODULE_SCRIPTS['locket_revenuecat.js'], { filename: 'locket_revenuecat.js' }),
    rcUs: new vm.Script(MODULE_SCRIPTS['locket_rc_us.js'], { filename: 'locket_rc_us.js' }),
    aiCatalog: new vm.Script(MODULE_SCRIPTS['locket_ai_catalog.js'], { filename: 'locket_ai_catalog.js' }),
    badgeLocal: new vm.Script(MODULE_SCRIPTS['locket_badge_local.js'], { filename: 'locket_badge_local.js' }),
  };
}

function runModuleScript(
  script: vm.Script,
  opts: {
    $request?: { method: string; url: string; headers: Record<string, string>; body?: string };
    $response?: { status: number; headers: Record<string, string>; body: string };
    $argument?: string;
  },
): { headers?: Record<string, string>; body?: string } {
  let out: unknown = {};
  const sandbox: Record<string, unknown> = {
    console,
    Date,
    Object,
    Array,
    String,
    Number,
    Boolean,
    JSON,
    Math,
    Set,
    Map,
    RegExp,
    parseInt,
    parseFloat,
    encodeURIComponent,
    decodeURIComponent,
    $request: opts.$request,
    $response: opts.$response,
    $argument: opts.$argument || '',
    $notification: { post: () => {} },
    $done: (val: unknown) => {
      out = val;
    },
  };
  script.runInNewContext(sandbox, { timeout: 2500 });
  return (out && typeof out === 'object' ? out : {}) as { headers?: Record<string, string>; body?: string };
}

async function resolveUpstreamIpViaDoh(hostname: string): Promise<string> {
  const clean = hostname.trim().toLowerCase();
  const cached = DNS_CACHE.get(clean);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.ip;
  }
  const resp = await fetch(`https://1.1.1.1/dns-query?name=${encodeURIComponent(clean)}&type=A`, {
    headers: { Accept: 'application/dns-json' },
  });
  if (!resp.ok) {
    throw new Error(`DoH upstream lookup failed for ${clean}: HTTP ${resp.status}`);
  }
  const data = (await resp.json()) as { Answer?: Array<{ type: number; data: string }> };
  const record = (data.Answer || []).find((a) => a.type === 1 && /^\d+\.\d+\.\d+\.\d+$/.test(a.data));
  if (!record) {
    throw new Error(`No A record found via 1.1.1.1 for ${clean}`);
  }
  DNS_CACHE.set(clean, { ip: record.data, expiresAt: Date.now() + 5 * 60 * 1000 });
  return record.data;
}

function readIncomingBody(req: http.IncomingMessage, maxBytes = 50 * 1024 * 1024): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request body exceeds limit'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function flattenHeaders(raw: http.IncomingHttpHeaders): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v === undefined) continue;
    out[k] = Array.isArray(v) ? v.join(', ') : v;
  }
  return out;
}

function decompressBody(buf: Buffer, contentEncoding: string | undefined): Buffer {
  if (!buf || buf.length === 0) return buf;
  const enc = (contentEncoding || '').toLowerCase();
  if (!enc || enc === 'identity') return buf;
  try {
    if (enc.includes('gzip')) return zlib.gunzipSync(buf);
    if (enc.includes('br')) return zlib.brotliDecompressSync(buf);
    if (enc.includes('deflate')) return zlib.inflateSync(buf);
  } catch {
    return buf;
  }
  return buf;
}

function deleteHeaderCaseInsensitive(headers: Record<string, string | number>, names: string[]): void {
  const drop = new Set(names.map((n) => n.toLowerCase()));
  for (const key of Object.keys(headers)) {
    if (drop.has(key.toLowerCase())) {
      delete headers[key];
    }
  }
}

function forwardHttpsUpstream(opts: {
  upstreamIp: string;
  hostname: string;
  port?: number;
  method: string;
  path: string;
  headers: Record<string, string>;
  body: Buffer;
}): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer }> {
  return new Promise((resolve, reject) => {
    const reqHeaders: Record<string, string | number> = { ...opts.headers };
    deleteHeaderCaseInsensitive(reqHeaders, [
      'host',
      'content-length',
      'transfer-encoding',
      'connection',
      'keep-alive',
      'proxy-connection',
      'expect',
      'accept-encoding',
    ]);
    reqHeaders['Host'] = opts.hostname;
    reqHeaders['Accept-Encoding'] = 'gzip, deflate, br';
    if (opts.body.length > 0) {
      reqHeaders['Content-Length'] = opts.body.length;
    }

    const req = https.request(
      {
        host: opts.upstreamIp,
        port: opts.port || 443,
        servername: opts.hostname,
        method: opts.method,
        path: opts.path,
        headers: reqHeaders,
        timeout: 25000,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (c: Buffer) => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode || 200,
            headers: res.headers,
            body: Buffer.concat(chunks),
          });
        });
      },
    );

    req.on('timeout', () => {
      req.destroy(new Error(`Upstream timeout for ${opts.hostname}${opts.path}`));
    });
    req.on('error', reject);
    if (opts.body.length > 0) {
      req.write(opts.body);
    }
    req.end();
  });
}

function writeResponse(
  res: http.ServerResponse,
  status: number,
  rawHeaders: http.IncomingHttpHeaders | Record<string, string>,
  body: Buffer | string,
  extraHeaders?: Record<string, string>,
): void {
  const outHeaders: Record<string, string> = {};
  const extraLower = new Set(Object.keys(extraHeaders || {}).map((k) => k.toLowerCase()));
  for (const [k, v] of Object.entries(rawHeaders)) {
    if (v === undefined) continue;
    const low = k.toLowerCase();
    if (
      low === 'transfer-encoding' ||
      low === 'connection' ||
      low === 'content-length' ||
      low === 'content-encoding' ||
      low === 'keep-alive' ||
      extraLower.has(low)
    ) {
      continue;
    }
    outHeaders[k] = Array.isArray(v) ? v.join(', ') : String(v);
  }
  if (extraHeaders) {
    Object.assign(outHeaders, extraHeaders);
  }
  const buf = typeof body === 'string' ? Buffer.from(body, 'utf8') : body;
  outHeaders['Content-Length'] = String(buf.length);
  res.writeHead(status, outHeaders);
  res.end(buf);
}

export interface MitmServerOptions {
  port?: number;
  host?: string;
  workerBaseUrl?: string;
  allFriends?: boolean;
  caDir?: string;
  upstreamResolver?: (hostname: string) => Promise<{ ip: string; port?: number }>;
}

export async function startMitmServer(options: MitmServerOptions = {}): Promise<{
  server: https.Server;
  port: number;
  rootCa: RootCaBundle;
  close: () => Promise<void>;
}> {
  const port = options.port ?? (Number(process.env.MITM_PORT || 443) || 443);
  const host = options.host || process.env.MITM_HOST || '0.0.0.0';
  const workerBaseUrl = (options.workerBaseUrl || process.env.WORKER_BASE_URL || 'https://yangdvu-vip.nnguynn0909.workers.dev')
    .trim()
    .replace(/\/+$/, '');
  const allFriendsArg = options.allFriends ? 'all_friends=true' : 'all_friends=false';

  const rootCa = ensureRootCa(options.caDir);
  const certMgr = new LeafCertManager(rootCa);
  const scripts = compileScripts();

  const resolveUpstream =
    options.upstreamResolver ||
    (async (hostname: string) => ({ ip: await resolveUpstreamIpViaDoh(hostname), port: 443 }));

  const server = https.createServer(
    {
      SNICallback: (servername, cb) => {
        try {
          if (!certMgr.isAllowedHost(servername)) {
            cb(new Error(`Host not in MITM allowlist: ${servername}`));
            return;
          }
          cb(null, certMgr.getContext(servername));
        } catch (err) {
          cb(err instanceof Error ? err : new Error('SNI cert error'));
        }
      },
    },
    async (req, res) => {
      try {
        const rawHost = String(req.headers.host || '').split(':')[0].trim().toLowerCase();
        const urlPath = req.url || '/';
        const pathname = urlPath.split('?')[0];
        const method = (req.method || 'GET').toUpperCase();

        // Health & DNS-check endpoint on any intercepted host
        if (method === 'GET' && (pathname === '/api/public/dns-update-status' || pathname === '/__mitm_health')) {
          writeResponse(
            res,
            200,
            {},
            JSON.stringify({ ok: true, service: 'yangdvu-mitm', host: rawHost, caFingerprint: rootCa.fingerprintSha256 }),
            {
              'Content-Type': 'application/json; charset=utf-8',
              'Access-Control-Allow-Origin': '*',
              'Cache-Control': 'no-store',
            },
          );
          return;
        }

        if (method === 'OPTIONS' && pathname === '/api/public/dns-update-status') {
          writeResponse(res, 204, {}, '', {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, OPTIONS',
            'Access-Control-Allow-Headers': '*',
          });
          return;
        }

        const reqBodyBuf = await readIncomingBody(req);
        let reqHeaders = flattenHeaders(req.headers);

        // AI Filter generation -> forward directly to Cloudflare Worker AI Engine
        if (
          (rawHost === 'api.locketcamera.com' || rawHost === 'us-central1-locket-4252a.cloudfunctions.net') &&
          pathname === '/generateFilteredImage' &&
          method === 'POST'
        ) {
          const target = `${workerBaseUrl}${urlPath}`;
          const fwdHeaders: Record<string, string> = {
            'Content-Type': reqHeaders['content-type'] || reqHeaders['Content-Type'] || 'application/json',
            'X-YangDvu-Module': 'YangDvu_Locket_AI',
          };
          const bodyCopy = new ArrayBuffer(reqBodyBuf.byteLength);
          new Uint8Array(bodyCopy).set(reqBodyBuf);
          const aiResp = await fetch(target, {
            method: 'POST',
            headers: fwdHeaders,
            body: bodyCopy,
          });
          const aiText = await aiResp.text();
          logMitm(`${method} ${rawHost}${pathname} -> WorkerAI ${aiResp.status} (${aiText.length}B)`);
          writeResponse(res, aiResp.status, {}, aiText, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
          });
          return;
        }

        // Direct image proxy for /media/ydv_<id>.jpg -> Worker /ai-img/<id>
        if (rawHost === 'api.locketcamera.com' && method === 'GET') {
          const imgMatch = pathname.match(/^\/media\/ydv_([a-f0-9]{16,64})\.jpg$/i);
          if (imgMatch) {
            const imgResp = await fetch(`${workerBaseUrl}/ai-img/${imgMatch[1]}`);
            const imgBuf = Buffer.from(await imgResp.arrayBuffer());
            logMitm(`GET ${rawHost}${pathname} -> WorkerImg ${imgResp.status} (${imgBuf.length}B)`);
            writeResponse(res, imgResp.status, {}, imgBuf, {
              'Content-Type': imgResp.headers.get('Content-Type') || 'image/jpeg',
              'Cache-Control': 'public, max-age=3600',
              'Access-Control-Allow-Origin': '*',
            });
            return;
          }
        }

        if (!certMgr.isAllowedHost(rawHost)) {
          writeResponse(res, 403, {}, JSON.stringify({ error: 'Host not permitted' }), {
            'Content-Type': 'application/json; charset=utf-8',
          });
          return;
        }

        let outboundBody = reqBodyBuf;

        // Request mutations
        if (rawHost === 'api.revenuecat.com' && /\/(receipts|subscribers)/i.test(pathname)) {
          delete reqHeaders['x-revenuecat-etag'];
          delete reqHeaders['X-RevenueCat-ETag'];
          delete reqHeaders['if-none-match'];
          delete reqHeaders['If-None-Match'];
          reqHeaders['X-Forwarded-For'] = '8.8.8.8';
          reqHeaders['CF-IPCountry'] = 'US';
        } else if (rawHost === 'firebaseremoteconfig.googleapis.com' && pathname.includes('/namespaces/firebase:fetch')) {
          const patched = runModuleScript(scripts.rcUs, {
            $request: {
              method,
              url: `https://${rawHost}${urlPath}`,
              headers: reqHeaders,
              body: reqBodyBuf.toString('utf8'),
            },
          });
          if (patched.headers) reqHeaders = patched.headers;
          if (typeof patched.body === 'string') outboundBody = Buffer.from(patched.body, 'utf8');
        }

        const upstreamTarget = await resolveUpstream(rawHost);
        const upstreamRes = await forwardHttpsUpstream({
          upstreamIp: upstreamTarget.ip,
          port: upstreamTarget.port,
          hostname: rawHost,
          method,
          path: urlPath,
          headers: reqHeaders,
          body: outboundBody,
        });

        const rawEncoding = String(upstreamRes.headers['content-encoding'] || '');
        const plainBuf = decompressBody(upstreamRes.body, rawEncoding);
        const ctype = String(upstreamRes.headers['content-type'] || '');

        if (rawHost === 'api.revenuecat.com' && /\/(receipts|subscribers)/i.test(pathname) && ctype.includes('json')) {
          const out = runModuleScript(scripts.revenuecat, {
            $response: {
              status: upstreamRes.status,
              headers: flattenHeaders(upstreamRes.headers),
              body: plainBuf.toString('utf8'),
            },
          });
          logMitm(`${method} ${rawHost}${pathname} -> RC patched 200 (upstream=${upstreamRes.status})`);
          writeResponse(res, 200, upstreamRes.headers, out.body || plainBuf, {
            'Content-Type': 'application/json; charset=utf-8',
          });
          return;
        }

        if (rawHost === 'firebaseremoteconfig.googleapis.com' && ctype.includes('json')) {
          const out = runModuleScript(scripts.aiCatalog, {
            $response: {
              status: upstreamRes.status,
              headers: flattenHeaders(upstreamRes.headers),
              body: plainBuf.toString('utf8'),
            },
          });
          logMitm(`${method} ${rawHost}${pathname} -> FirebaseRC patched 200 (upstream=${upstreamRes.status})`);
          writeResponse(res, 200, upstreamRes.headers, out.body || plainBuf, {
            'Content-Type': 'application/json; charset=utf-8',
          });
          return;
        }

        if (rawHost === 'api.locketcamera.com' && ctype.includes('json')) {
          const isReadEndpoint = /get|fetch|account|user|friend|moment|recipient|status|catalog|subscription|profile/i.test(pathname) && !/postMoment|upload|delete/i.test(pathname);
          if (isReadEndpoint) {
            const out = runModuleScript(scripts.badgeLocal, {
              $argument: allFriendsArg,
              $request: {
                method,
                url: `https://${rawHost}${urlPath}`,
                headers: reqHeaders,
              },
              $response: {
                status: upstreamRes.status,
                headers: flattenHeaders(upstreamRes.headers),
                body: plainBuf.toString('utf8'),
              },
            });
            logMitm(`${method} ${rawHost}${pathname} -> BadgePatched ${upstreamRes.status}`);
            writeResponse(res, upstreamRes.status, upstreamRes.headers, out.body || plainBuf, {
              'Content-Type': 'application/json; charset=utf-8',
            });
            return;
          }
        }

        logMitm(
          `${method} ${rawHost}${pathname} -> passthrough ${upstreamRes.status}` +
            (upstreamRes.status >= 400 ? ` body=${plainBuf.toString('utf8').slice(0, 240)}` : ''),
        );
        writeResponse(res, upstreamRes.status, upstreamRes.headers, plainBuf);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'MITM internal error';
        logMitm(`ERR ${req.method} ${req.headers.host}${req.url} -> ${msg}`);
        writeResponse(res, 502, {}, JSON.stringify({ ok: false, error: msg }), {
          'Content-Type': 'application/json; charset=utf-8',
        });
      }
    },
  );

  server.on('tlsClientError', (err, socket) => {
    const remote = (socket && (socket as unknown as { remoteAddress?: string }).remoteAddress) || '-';
    logMitm(`TLS_ERR remote=${remote} msg=${err.message}`);
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.removeListener('error', reject);
      resolve();
    });
  });

  const addr = server.address();
  const actualPort = typeof addr === 'object' && addr ? addr.port : port;
  return {
    server,
    port: actualPort,
    rootCa,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}

async function detectPublicIpv4(): Promise<string> {
  const resp = await fetch('https://api.ipify.org');
  if (!resp.ok) throw new Error(`ipify failed: HTTP ${resp.status}`);
  return (await resp.text()).trim();
}

async function syncToWorker(workerBaseUrl: string, password: string, publicIp: string, caCertPem: string): Promise<void> {
  const loginRes = await fetch(`${workerBaseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  if (!loginRes.ok) {
    throw new Error(`Admin login failed (${loginRes.status}): ${await loginRes.text()}`);
  }
  const setCookie = loginRes.headers.get('set-cookie') || '';
  const cookiePair = setCookie.split(';')[0] || '';

  const saveRes = await fetch(`${workerBaseUrl}/api/mitm/config`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookiePair ? { Cookie: cookiePair } : {}),
    },
    body: JSON.stringify({ mitmPublicIp: publicIp, caCertPem }),
  });
  const saveJson = (await saveRes.json()) as { success?: boolean; error?: string };
  if (!saveRes.ok || !saveJson.success) {
    throw new Error(`Sync MITM config failed: ${saveJson.error || saveRes.status}`);
  }
}

// CLI entrypoint when invoked directly: node dist/mitm/server.js
const isDirectRun =
  typeof process !== 'undefined' &&
  Array.isArray(process.argv) &&
  process.argv[1] &&
  path.resolve(process.argv[1]).toLowerCase().endsWith(path.join('mitm', 'server.js').toLowerCase());

if (isDirectRun) {
  const args = process.argv.slice(2);
  const getArg = (flag: string): string | undefined => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : undefined;
  };
  const port = Number(getArg('--port') || process.env.MITM_PORT || 443) || 443;
  const workerUrl = (getArg('--worker') || process.env.WORKER_BASE_URL || 'https://yangdvu-vip.nnguynn0909.workers.dev')
    .trim()
    .replace(/\/+$/, '');
  const caDir = getArg('--ca-dir') || path.join(process.cwd(), 'data', 'ca');

  startMitmServer({ port, workerBaseUrl: workerUrl, caDir })
    .then(async (started) => {
      console.log('=======================================================');
      console.log(`YangDvu VIP Direct MITM Server listening on 0.0.0.0:${started.port}`);
      console.log(`CA Cert : ${path.join(caDir, 'yangdvu-ca.crt')}`);
      console.log(`CA SHA256: ${started.rootCa.fingerprintSha256}`);
      console.log(`AI Engine: ${workerUrl}`);
      console.log('=======================================================');

      if (args.includes('--sync')) {
        const pass = getArg('--password') || process.env.ADMIN_PASSWORD || '';
        const ip = getArg('--ip') || (await detectPublicIpv4());
        await syncToWorker(workerUrl, pass, ip, started.rootCa.certPem);
        console.log(`[SYNC OK] Worker ${workerUrl} updated -> MITM IP = ${ip}`);
      }
    })
    .catch((err) => {
      console.error('MITM server failed to start:', err instanceof Error ? err.message : err);
      process.exit(1);
    });
}
