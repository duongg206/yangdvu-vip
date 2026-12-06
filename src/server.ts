import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import {
  buildLocketFilterResponse,
  bytesToBase64,
  getAiStatusSummary,
  parseFilterRequest,
  runAiImageEdit,
} from './core/aiEngine.js';
import {
  emptyStoredAiKeys,
  normalizeStoredAiKeys,
  processAiKeyRequest,
  type StoredAiKeys,
} from './core/aiKeyStore.js';
import { AI_FILTER_PRESETS } from './core/aiPrompts.js';
import {
  buildClearSessionCookie,
  buildSessionSetCookie,
  createSessionToken,
  isAuthEnabled,
  isAuthorizedRequest,
  LOGIN_HTML,
  verifyAdminPassword,
} from './core/auth.js';
import {
  burstResyncWithPool,
  checkStatus,
  getTokenPoolSummary,
  injectGoldWithPool,
  resolveTarget,
  selectTokenPool,
} from './core/activator.js';
import {
  buildDirectMitmMobileconfig,
  buildHostsFile,
  buildSplitDnsMobileconfig,
  validateHttpsUrl,
  validateMobileconfigXml,
  type DnsProfileTier,
} from './core/dns.js';
import { handleDohRequest } from './core/doh.js';
import {
  extractCertDerBase64,
  getCertSha256Hex,
  isValidIpv4,
  normalizeMitmConfig,
  type MitmPublicConfig,
} from './core/mitmStore.js';
import { APP_ROOT, loadEnvConfig, loadSeedAccounts } from './core/env.js';

const ALLOW_MODULES = new Set([
  'YangDvu_Locket_Gold.sgmodule',
  'YangDvu_Locket_AI.sgmodule',
  'YangDvu_Locket_AI.conf',
  'YangDvu_3in1_VIP.sgmodule',
  'YangDvu_Sniffer.sgmodule',
]);

const ALLOW_JS_SCRIPTS = new Set([
  'deleteHeader.js',
  'locket_revenuecat.js',
  'locket_camui.js',
  'locket_ai_catalog.js',
  'locket_ai_filter.js',
  'locket_rc_us.js',
  'locket_req_gate.js',
  'locket_badge_local.js',
  'locket_catalog_probe.js',
  'locket_sniffer.js',
  'youtube.request.js',
  'youtube.response.js',
  'spotify-json.js',
  'spotify-proto.js',
]);

interface LocalCachedImage {
  bytes: Uint8Array;
  mimeType: string;
  expiresAt: number;
}

const LOCAL_AI_CACHE = new Map<string, LocalCachedImage>();
const MAX_LOCAL_AI_IMAGES = 100;

function storeLocalAiImage(bytes: Uint8Array, mimeType: string): string {
  const now = Date.now();
  for (const [k, v] of LOCAL_AI_CACHE) {
    if (v.expiresAt <= now) LOCAL_AI_CACHE.delete(k);
  }
  while (LOCAL_AI_CACHE.size >= MAX_LOCAL_AI_IMAGES) {
    const firstKey = LOCAL_AI_CACHE.keys().next().value;
    if (!firstKey) break;
    LOCAL_AI_CACHE.delete(firstKey);
  }
  const id = crypto.randomBytes(16).toString('hex');
  LOCAL_AI_CACHE.set(id, { bytes, mimeType, expiresAt: now + 3600 * 1000 });
  return id;
}

async function toWebRequest(req: http.IncomingMessage, fullUrl: string, maxBytes = 15 * 1024 * 1024): Promise<Request> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Request body quá lớn.');
    }
    chunks.push(buf);
  }
  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string') headers.set(k, v);
    else if (Array.isArray(v)) headers.set(k, v.join(', '));
  }
  const method = (req.method || 'POST').toUpperCase();
  const raw = Buffer.concat(chunks);
  if (method === 'GET' || method === 'HEAD') {
    return new Request(fullUrl, { method, headers });
  }
  const body = new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
  return new Request(fullUrl, {
    method,
    headers,
    body,
  });
}

function getLanIps(): string[] {
  const nets = os.networkInterfaces();
  const ips: string[] = [];
  for (const list of Object.values(nets)) {
    if (!list) continue;
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  return ips;
}

const LOCAL_AI_KEYS_PATH = path.join(APP_ROOT, 'out', 'ai-keys.json');
const LOCAL_MITM_CONFIG_PATH = path.join(APP_ROOT, 'data', 'mitm-config.json');
const LOCAL_CA_CERT_PATH = path.join(APP_ROOT, 'data', 'ca', 'yangdvu-ca.crt');

function loadLocalMitmConfig(): MitmPublicConfig {
  let raw: Record<string, unknown> = {};
  try {
    if (fs.existsSync(LOCAL_MITM_CONFIG_PATH)) {
      raw = JSON.parse(fs.readFileSync(LOCAL_MITM_CONFIG_PATH, 'utf8')) as Record<string, unknown>;
    }
  } catch {}
  if (!raw.caCertPem && fs.existsSync(LOCAL_CA_CERT_PATH)) {
    raw.caCertPem = fs.readFileSync(LOCAL_CA_CERT_PATH, 'utf8');
  }
  return normalizeMitmConfig(raw, env);
}

function saveLocalMitmConfig(cfg: MitmPublicConfig): void {
  fs.mkdirSync(path.dirname(LOCAL_MITM_CONFIG_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_MITM_CONFIG_PATH, JSON.stringify(cfg, null, 2), 'utf8');
}

async function loadLocalAiKeys(): Promise<StoredAiKeys> {
  try {
    if (!fs.existsSync(LOCAL_AI_KEYS_PATH)) return emptyStoredAiKeys();
    const raw = JSON.parse(fs.readFileSync(LOCAL_AI_KEYS_PATH, 'utf8'));
    return normalizeStoredAiKeys(raw);
  } catch {
    return emptyStoredAiKeys();
  }
}

async function saveLocalAiKeys(data: StoredAiKeys): Promise<void> {
  fs.mkdirSync(path.dirname(LOCAL_AI_KEYS_PATH), { recursive: true });
  fs.writeFileSync(LOCAL_AI_KEYS_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function sendJson(
  res: http.ServerResponse,
  status: number,
  payload: unknown,
  extraHeaders?: Record<string, string>,
): void {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(extraHeaders || {}),
  });
  res.end(body);
}

function sendText(
  res: http.ServerResponse,
  status: number,
  contentType: string,
  body: string,
  downloadName?: string
): void {
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  };
  if (downloadName) {
    headers['Content-Disposition'] = `attachment; filename="${downloadName}"`;
  }
  res.writeHead(status, headers);
  res.end(body);
}

async function readJsonBody(req: http.IncomingMessage, maxBytes = 65536): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('Request body quá lớn.');
    }
    chunks.push(buf);
  }
  const text = Buffer.concat(chunks).toString('utf8').trim();
  if (!text) return {};
  const parsed = JSON.parse(text) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Payload phải là JSON object.');
  }
  return parsed as Record<string, unknown>;
}

function sanitizeBaseUrl(rawBase: string | null, req: http.IncomingMessage): string {
  if (rawBase) {
    try {
      const u = new URL(rawBase.trim());
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        return u.toString().replace(/\/+$/, '');
      }
    } catch {
      // fallback to request host
    }
  }
  const host = req.headers.host || '127.0.0.1:8787';
  return `http://${host}`;
}

function parseCliOptions(argv: string[]): { lan: boolean; port: number | null; healthCheck: boolean } {
  let lan = false;
  let port: number | null = null;
  let healthCheck = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--lan') lan = true;
    else if (arg === '--check') healthCheck = true;
    else if (arg === '--port' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isInteger(n) && n > 0 && n <= 65535) port = n;
    }
  }
  return { lan, port, healthCheck };
}

const cliOpts = parseCliOptions(process.argv.slice(2));
const env = loadEnvConfig();
const seedAccounts = loadSeedAccounts();
const port = cliOpts.port ?? (Number(env.PORT) || 8787);
const host = cliOpts.lan ? '0.0.0.0' : '127.0.0.1';
const rcBase =
  typeof env.REVENUECAT_API_BASE === 'string' && env.REVENUECAT_API_BASE.trim()
    ? env.REVENUECAT_API_BASE.trim()
    : 'https://api.revenuecat.com';

if (cliOpts.healthCheck) {
  const pool = getTokenPoolSummary(env);
  console.log(
    JSON.stringify({
      ok: true,
      app: 'yangdvu-vip',
      poolCount: pool.length,
      seedAccounts: seedAccounts.length,
    })
  );
  process.exit(0);
}

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = reqUrl.pathname;

  try {
    const isHttps = req.headers['x-forwarded-proto'] === 'https';

    if (req.method === 'OPTIONS' && (pathname === '/generateFilteredImage' || pathname.startsWith('/ai-img/'))) {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-YangDvu-Module',
      });
      res.end();
      return;
    }

    if (req.method === 'POST' && pathname === '/api/auth/login') {
      if (!isAuthEnabled(env)) {
        sendJson(res, 200, { success: true, authEnabled: false });
        return;
      }
      const body = await readJsonBody(req);
      const password = typeof body.password === 'string' ? body.password : '';
      const ok = await verifyAdminPassword(password, String(env.ADMIN_PASSWORD || ''));
      if (!ok) {
        sendJson(res, 401, { success: false, error: 'Sai mật khẩu Admin.' });
        return;
      }
      const token = await createSessionToken(String(env.ADMIN_PASSWORD || ''));
      sendJson(res, 200, { success: true, authEnabled: true }, {
        'Set-Cookie': buildSessionSetCookie(token, isHttps),
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      sendJson(res, 200, { success: true }, {
        'Set-Cookie': buildClearSessionCookie(isHttps),
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/generateFilteredImage') {
      const storedKeys = await loadLocalAiKeys();
      const webReq = await toWebRequest(req, reqUrl.toString());
      const input = await parseFilterRequest(webReq);
      const result = await runAiImageEdit(env, input, storedKeys);
      const id = storeLocalAiImage(result.imageBytes, result.mimeType);
      const origin = `http://${req.headers.host || `127.0.0.1:${port}`}`;
      const isLocketModule = String(req.headers['x-yangdvu-module'] || '').trim() === 'YangDvu_Locket_AI';
      const outputUrl = isLocketModule
        ? `https://api.locketcamera.com/media/ydv_${id}.jpg`
        : `${origin}/ai-img/${id}`;
      const payload = buildLocketFilterResponse(outputUrl, {
        provider: result.provider,
        model: result.model,
        canonicalFilterId: result.canonicalFilterId,
        attempts: result.attempts,
        storage: 'memory',
      });
      sendJson(res, 200, payload);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/ai-img/')) {
      const id = pathname.slice('/ai-img/'.length).trim();
      if (!/^[a-f0-9]{16,64}$/i.test(id)) {
        sendText(res, 400, 'text/plain; charset=utf-8', 'Invalid image id');
        return;
      }
      const cached = LOCAL_AI_CACHE.get(id);
      if (!cached || cached.expiresAt <= Date.now()) {
        LOCAL_AI_CACHE.delete(id);
        sendText(res, 404, 'text/plain; charset=utf-8', 'Image expired or not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': cached.mimeType,
        'Cache-Control': 'public, max-age=3600',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(Buffer.from(cached.bytes));
      return;
    }

    if ((req.method === 'GET' || req.method === 'POST') && pathname === '/dns-query') {
      const mitmCfg = loadLocalMitmConfig();
      const webReq = await toWebRequest(req, reqUrl.toString());
      const dohResp = await handleDohRequest(webReq, mitmCfg.mitmPublicIp);
      const buf = Buffer.from(await dohResp.arrayBuffer());
      res.writeHead(dohResp.status, {
        'Content-Type': dohResp.headers.get('Content-Type') || 'application/dns-message',
        'Cache-Control': 'no-store',
      });
      res.end(buf);
      return;
    }

    if (req.method === 'GET' && (pathname === '/dns/direct.mobileconfig' || pathname === '/install')) {
      const mitmCfg = loadLocalMitmConfig();
      const caDerB64 = extractCertDerBase64(mitmCfg.caCertPem);
      if (!mitmCfg.mitmPublicIp || !caDerB64) {
        sendText(
          res,
          404,
          'text/plain; charset=utf-8',
          'Chế độ Direct DNS (Không cần Shadowrocket) chưa được cấu hình IP MITM và Root CA.',
        );
        return;
      }
      const username = (reqUrl.searchParams.get('user') || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '');
      const origin = sanitizeBaseUrl(null, req);
      const ipParam = (reqUrl.searchParams.get('ip') || '').trim();
      const dohUrl = isValidIpv4(ipParam)
        ? `${origin}/dns-query?ip=${encodeURIComponent(ipParam)}`
        : `${origin}/dns-query`;
      const generated = buildDirectMitmMobileconfig({
        dohUrl,
        caCertDerBase64: caDerB64,
        username: username || undefined,
      });
      sendText(res, 200, 'application/x-apple-aspen-config; charset=utf-8', generated.xml, generated.fileName);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/public/mitm-status') {
      const mitmCfg = loadLocalMitmConfig();
      const fp = mitmCfg.caCertPem ? await getCertSha256Hex(mitmCfg.caCertPem) : null;
      sendJson(res, 200, {
        configured: Boolean(mitmCfg.mitmPublicIp && mitmCfg.caCertPem),
        dohUrl: `${sanitizeBaseUrl(null, req)}/dns-query`,
        fingerprintSha256: fp,
        updatedAt: mitmCfg.updatedAt || null,
      });
      return;
    }

    if (
      req.method === 'GET' &&
      (pathname === '/setup' || pathname === '/cai-dat' || pathname === '/friends' || pathname === '/kich-hoat')
    ) {
      const setupPath = path.join(APP_ROOT, 'public', 'setup.html');
      const rawDefaultDoh = typeof env.DNS_DOH_URL === 'string' ? env.DNS_DOH_URL.trim() : '';
      const safeDefaultDoh = validateHttpsUrl(rawDefaultDoh) ? rawDefaultDoh : '';
      const mitmCfg = loadLocalMitmConfig();
      const mitmReady = Boolean(mitmCfg.mitmPublicIp && extractCertDerBase64(mitmCfg.caCertPem));
      const fp = mitmReady ? (await getCertSha256Hex(mitmCfg.caCertPem)) || '' : '';
      const origin = sanitizeBaseUrl(null, req);
      const html = fs
        .readFileSync(setupPath, 'utf8')
        .replace(/__DEFAULT_DOH_URL__/g, safeDefaultDoh)
        .replace(/__DIRECT_MITM_READY__/g, mitmReady ? 'true' : 'false')
        .replace(/__DIRECT_MITM_DOH__/g, `${origin}/dns-query`)
        .replace(/__DIRECT_MITM_FP__/g, fp);
      sendText(res, 200, 'text/html; charset=utf-8', html);
      return;
    }

    if (req.method === 'GET' && pathname === '/dns/download') {
      const dohParam = (reqUrl.searchParams.get('doh') || '').trim();
      const dohFallback = typeof env.DNS_DOH_URL === 'string' ? env.DNS_DOH_URL.trim() : '';
      const dohUrl = dohParam || dohFallback;
      const tier: DnsProfileTier = reqUrl.searchParams.get('tier') === 'basic' ? 'basic' : 'vip';
      const bypassVnBanks = reqUrl.searchParams.get('bypass') === '1';
      const username = (reqUrl.searchParams.get('user') || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '');

      if (!validateHttpsUrl(dohUrl)) {
        sendText(res, 400, 'text/plain; charset=utf-8', 'DoH URL không hợp lệ.');
        return;
      }
      const generated = buildSplitDnsMobileconfig({
        dohUrl,
        tier,
        username: username || undefined,
        bypassVnBanks,
      });
      sendText(
        res,
        200,
        'application/x-apple-aspen-config; charset=utf-8',
        generated.xml,
        generated.fileName,
      );
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/modules/js/')) {
      const scriptName = pathname.slice('/modules/js/'.length);
      if (!ALLOW_JS_SCRIPTS.has(scriptName)) {
        sendText(res, 404, 'text/plain; charset=utf-8', 'Script not found');
        return;
      }
      const fullPath = path.join(APP_ROOT, 'modules', 'js', scriptName);
      let content = fs.readFileSync(fullPath, 'utf8');
      if (scriptName === 'locket_ai_filter.js') {
        const baseUrl = sanitizeBaseUrl(reqUrl.searchParams.get('base'), req);
        content = content.replace(/__BASE_URL__/g, baseUrl);
      }
      sendText(res, 200, 'application/javascript; charset=utf-8', content);
      return;
    }

    if (req.method === 'GET' && pathname.startsWith('/modules/')) {
      const modName = pathname.slice('/modules/'.length);
      if (!ALLOW_MODULES.has(modName)) {
        sendText(res, 404, 'text/plain; charset=utf-8', 'Module not found');
        return;
      }
      const baseUrl = sanitizeBaseUrl(reqUrl.searchParams.get('base'), req);
      const allFriends = reqUrl.searchParams.get('allFriends') === '1';
      let content = fs.readFileSync(path.join(APP_ROOT, 'modules', modName), 'utf8');
      content = content
        .replace(/__BASE_URL_ENC__/g, encodeURIComponent(baseUrl))
        .replace(/__BASE_URL__/g, baseUrl);
      if (allFriends) {
        content = content.replace('argument="all_friends=false"', 'argument="all_friends=true"');
      }
      sendText(res, 200, 'text/plain; charset=utf-8', content, modName);
      return;
    }

    // --- Admin Authentication Gate ---
    const authorized = await isAuthorizedRequest(env, req.headers.cookie);
    if (!authorized) {
      if (req.method === 'GET' && pathname === '/') {
        sendText(res, 200, 'text/html; charset=utf-8', LOGIN_HTML);
        return;
      }
      sendJson(res, 401, {
        success: false,
        authRequired: true,
        error: 'Chưa đăng nhập Admin.',
      });
      return;
    }

    if (req.method === 'GET' && pathname === '/') {
      const htmlPath = path.join(APP_ROOT, 'public', 'index.html');
      const html = fs.readFileSync(htmlPath, 'utf8');
      sendText(res, 200, 'text/html; charset=utf-8', html);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/info') {
      const pool = getTokenPoolSummary(env);
      const storedKeys = await loadLocalAiKeys();
      sendJson(res, 200, {
        success: true,
        app: 'YangDvu VIP',
        authEnabled: isAuthEnabled(env),
        port,
        lanMode: cliOpts.lan,
        lanIps: getLanIps(),
        defaultDohUrl: typeof env.DNS_DOH_URL === 'string' ? env.DNS_DOH_URL.trim() : '',
        retentionCheckMs: Number(env.LOCKET_RETENTION_CHECK_MS ?? 1100) || 1100,
        seedAccountCount: seedAccounts.length,
        pool,
        ai: getAiStatusSummary(env, storedKeys),
        aiPresets: AI_FILTER_PRESETS,
      });
      return;
    }

    if (pathname === '/api/ai/keys' && (req.method === 'GET' || req.method === 'POST' || req.method === 'DELETE')) {
      const body = req.method === 'GET' ? undefined : await readJsonBody(req);
      const out = await processAiKeyRequest({
        method: req.method,
        body,
        env,
        storage: 'local-file',
        loadKeys: loadLocalAiKeys,
        saveKeys: saveLocalAiKeys,
      });
      out.payload.ai = getAiStatusSummary(env, out.nextStored);
      sendJson(res, out.status, out.payload);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/ai/edit') {
      const storedKeys = await loadLocalAiKeys();
      const webReq = await toWebRequest(req, reqUrl.toString());
      const input = await parseFilterRequest(webReq);
      const result = await runAiImageEdit(env, input, storedKeys);
      const id = storeLocalAiImage(result.imageBytes, result.mimeType);
      const origin = `http://${req.headers.host || `127.0.0.1:${port}`}`;
      const isLocketModule = String(req.headers['x-yangdvu-module'] || '').trim() === 'YangDvu_Locket_AI';
      const outputUrl = isLocketModule
        ? `https://api.locketcamera.com/media/ydv_${id}.jpg`
        : `${origin}/ai-img/${id}`;
      const payload = buildLocketFilterResponse(outputUrl, {
        provider: result.provider,
        model: result.model,
        canonicalFilterId: result.canonicalFilterId,
        attempts: result.attempts,
        storage: 'memory',
      });
      payload.imageDataUri = `data:${result.mimeType};base64,${bytesToBase64(result.imageBytes)}`;
      payload.promptUsed = result.promptUsed;
      payload.outputBytes = result.imageBytes.length;
      sendJson(res, 200, payload);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/resolve') {
      const body = await readJsonBody(req);
      const target = typeof body.target === 'string' ? body.target : '';
      const resolved = await resolveTarget(target, env, seedAccounts);
      sendJson(res, resolved.uid ? 200 : 400, { success: Boolean(resolved.uid), resolved });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/status') {
      const body = await readJsonBody(req);
      const target = typeof body.target === 'string' ? body.target : '';
      const slot = typeof body.slot === 'string' ? body.slot : 'auto';
      const resolved = await resolveTarget(target, env, seedAccounts);
      if (!resolved.uid) {
        sendJson(res, 400, { success: false, resolved, error: resolved.error || 'Không tìm thấy UID.' });
        return;
      }
      const pool = selectTokenPool(env, slot);
      const status = await checkStatus(resolved.uid, pool[0].config, rcBase);
      sendJson(res, 200, { success: true, resolved, status });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/activate') {
      const body = await readJsonBody(req);
      const target = typeof body.target === 'string' ? body.target : '';
      const slot = typeof body.slot === 'string' ? body.slot : 'auto';
      const mode = body.mode === 'burst' ? 'burst' : 'normal';
      const pulses = Number(body.pulses ?? 5);
      const intervalMs = Number(body.intervalMs ?? 1600);

      const resolved = await resolveTarget(target, env, seedAccounts);
      if (!resolved.uid) {
        sendJson(res, 400, { success: false, resolved, error: resolved.error || 'Không tìm thấy UID.' });
        return;
      }

      const pool = selectTokenPool(env, slot);
      const retentionCheckMs =
        slot === 'auto' ? Math.max(0, Number(env.LOCKET_RETENTION_CHECK_MS ?? 1100) || 1100) : 0;

      const result =
        mode === 'burst'
          ? await burstResyncWithPool(resolved.uid, pool, rcBase, { pulses, intervalMs })
          : await injectGoldWithPool(resolved.uid, pool, rcBase, { retentionCheckMs });

      sendJson(res, 200, {
        success: result.success,
        resolved,
        result,
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/dns/generate') {
      const body = await readJsonBody(req);
      const tier: DnsProfileTier = body.tier === 'basic' ? 'basic' : 'vip';
      const format = body.format === 'hosts' ? 'hosts' : 'mobileconfig';
      const dohUrl =
        typeof body.dohUrl === 'string' && body.dohUrl.trim()
          ? body.dohUrl.trim()
          : typeof env.DNS_DOH_URL === 'string'
            ? env.DNS_DOH_URL.trim()
            : '';
      const username = typeof body.username === 'string' ? body.username.trim().replace(/[^a-zA-Z0-9_.-]/g, '') : undefined;
      const bypassVnBanks = Boolean(body.bypassVnBanks);
      const saveToOut = Boolean(body.saveToOut);

      if (format === 'hosts') {
        const content = buildHostsFile(tier);
        const fileName = `YangDvuVIP_${tier}.hosts`;
        let savedPath: string | undefined;
        if (saveToOut) {
          const outPath = path.join(APP_ROOT, 'out', fileName);
          fs.mkdirSync(path.dirname(outPath), { recursive: true });
          fs.writeFileSync(outPath, content, 'utf8');
          savedPath = outPath;
        }
        sendJson(res, 200, { success: true, format, fileName, content, savedPath });
        return;
      }

      if (!validateHttpsUrl(dohUrl)) {
        sendJson(res, 400, {
          success: false,
          error: 'Vui lòng nhập DoH URL hợp lệ (https://...) của riêng bạn trước khi tạo .mobileconfig.',
        });
        return;
      }

      const generated = buildSplitDnsMobileconfig({
        dohUrl,
        tier,
        username: username || undefined,
        bypassVnBanks,
      });
      const validation = validateMobileconfigXml(generated.xml, { allowOnDemandRules: bypassVnBanks });
      if (!validation.valid) {
        sendJson(res, 400, { success: false, error: validation.errors.join('; ') });
        return;
      }

      let savedPath: string | undefined;
      if (saveToOut) {
        const outPath = path.join(APP_ROOT, 'out', generated.fileName);
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, generated.xml, 'utf8');
        savedPath = outPath;
      }

      sendJson(res, 200, {
        success: true,
        format,
        fileName: generated.fileName,
        domainCount: generated.domainCount,
        content: generated.xml,
        savedPath,
      });
      return;
    }

    if (req.method === 'GET' && pathname === '/api/mitm/config') {
      const cfg = loadLocalMitmConfig();
      const fp = cfg.caCertPem ? await getCertSha256Hex(cfg.caCertPem) : null;
      const origin = sanitizeBaseUrl(null, req);
      sendJson(res, 200, {
        success: true,
        mitmPublicIp: cfg.mitmPublicIp,
        hasCaCert: Boolean(cfg.caCertPem),
        fingerprintSha256: fp,
        updatedAt: cfg.updatedAt,
        dohUrl: `${origin}/dns-query`,
        directDownloadUrl: `${origin}/dns/direct.mobileconfig`,
      });
      return;
    }

    if (req.method === 'POST' && pathname === '/api/mitm/config') {
      const body = await readJsonBody(req, 128 * 1024);
      const current = loadLocalMitmConfig();
      const rawIp = typeof body.mitmPublicIp === 'string' ? body.mitmPublicIp.trim() : current.mitmPublicIp;
      const rawPem = typeof body.caCertPem === 'string' ? body.caCertPem.trim() : current.caCertPem;
      if (!isValidIpv4(rawIp)) {
        sendJson(res, 400, { success: false, error: 'IPv4 MITM không hợp lệ.' });
        return;
      }
      if (!extractCertDerBase64(rawPem)) {
        sendJson(res, 400, { success: false, error: 'CA Certificate PEM không hợp lệ.' });
        return;
      }
      const nextCfg = {
        mitmPublicIp: rawIp,
        caCertPem: rawPem,
        updatedAt: new Date().toISOString(),
      };
      saveLocalMitmConfig(nextCfg);
      const fp = await getCertSha256Hex(rawPem);
      const origin = sanitizeBaseUrl(null, req);
      sendJson(res, 200, {
        success: true,
        mitmPublicIp: nextCfg.mitmPublicIp,
        hasCaCert: true,
        fingerprintSha256: fp,
        updatedAt: nextCfg.updatedAt,
        dohUrl: `${origin}/dns-query`,
        directDownloadUrl: `${origin}/dns/direct.mobileconfig`,
      });
      return;
    }

    if (req.method === 'DELETE' && pathname === '/api/mitm/config') {
      saveLocalMitmConfig({ mitmPublicIp: '', caCertPem: '', updatedAt: '' });
      sendJson(res, 200, { success: true });
      return;
    }

    sendJson(res, 404, { success: false, error: 'Endpoint không tồn tại.' });
  } catch (err) {
    sendJson(res, 500, {
      success: false,
      error: err instanceof Error ? err.message : 'Lỗi máy chủ nội bộ.',
    });
  }
});

server.listen(port, host, () => {
  const lanIps = getLanIps();
  console.log(`========================================================`);
  console.log(`  YangDvu VIP · Local Locket Gold & Module Studio`);
  console.log(`  Local URL : http://127.0.0.1:${port}`);
  if (cliOpts.lan && lanIps.length > 0) {
    for (const ip of lanIps) {
      console.log(`  LAN URL   : http://${ip}:${port}  (Mo tren iPhone cung Wi-Fi)`);
    }
  } else {
    console.log(`  LAN Mode  : Dang tat (chay start-lan-safe.bat de cai truc tiep qua Wi-Fi)`);
  }
  console.log(`========================================================`);
});
