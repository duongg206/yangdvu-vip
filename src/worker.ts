import {
  buildLocketFilterResponse,
  bytesToBase64,
  getAiStatusSummary,
  parseFilterRequest,
  runAiImageEdit,
} from './core/aiEngine.js';
import { loadKvAiKeys, processAiKeyRequest, saveKvAiKeys } from './core/aiKeyStore.js';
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
  loadKvMitmConfig,
  saveKvMitmConfig,
} from './core/mitmStore.js';
import type { EnvConfig } from './core/types.js';
import { INDEX_HTML, MODULES, MODULE_SCRIPTS, SETUP_HTML } from './generated/staticAssets.js';

const AI_IMG_PREFIX = 'ai-img:';
const AI_IMG_TTL_SECONDS = 3600;

function jsonResponse(status: number, payload: unknown, extraHeaders?: Record<string, string>): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...(extraHeaders || {}),
    },
  });
}

function textResponse(
  status: number,
  contentType: string,
  body: string,
  downloadName?: string
): Response {
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'Cache-Control': 'no-store',
  };
  if (downloadName) {
    headers['Content-Disposition'] = `attachment; filename="${downloadName}"`;
  }
  return new Response(body, { status, headers });
}

async function readJsonBody(request: Request, maxBytes = 65536): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > maxBytes) {
    throw new Error('Request body quá lớn.');
  }
  const trimmed = text.trim();
  if (!trimmed) return {};
  const parsed = JSON.parse(trimmed) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Payload phải là JSON object.');
  }
  return parsed as Record<string, unknown>;
}

function sanitizeBaseUrl(rawBase: string | null, fallbackOrigin: string): string {
  if (rawBase) {
    try {
      const u = new URL(rawBase.trim());
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        return u.toString().replace(/\/+$/, '');
      }
    } catch {
      // fallback to worker origin
    }
  }
  return fallbackOrigin.replace(/\/+$/, '');
}

export default {
  async fetch(request: Request, env: EnvConfig): Promise<Response> {
    const reqUrl = new URL(request.url);
    const pathname = reqUrl.pathname;
    const rcBase =
      typeof env.REVENUECAT_API_BASE === 'string' && env.REVENUECAT_API_BASE.trim()
        ? env.REVENUECAT_API_BASE.trim()
        : 'https://api.revenuecat.com';

    try {
      const isHttps = reqUrl.protocol === 'https:';

      if (request.method === 'OPTIONS' && (pathname === '/generateFilteredImage' || pathname.startsWith('/ai-img/'))) {
        return new Response(null, {
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-YangDvu-Module',
          },
        });
      }

      if (request.method === 'POST' && pathname === '/api/auth/login') {
        if (!isAuthEnabled(env)) {
          return jsonResponse(200, { success: true, authEnabled: false });
        }
        const body = await readJsonBody(request);
        const password = typeof body.password === 'string' ? body.password : '';
        const ok = await verifyAdminPassword(password, String(env.ADMIN_PASSWORD || ''));
        if (!ok) {
          return jsonResponse(401, { success: false, error: 'Sai mật khẩu Admin.' });
        }
        const token = await createSessionToken(String(env.ADMIN_PASSWORD || ''));
        return jsonResponse(
          200,
          { success: true, authEnabled: true },
          { 'Set-Cookie': buildSessionSetCookie(token, isHttps) },
        );
      }

      if (request.method === 'POST' && pathname === '/api/auth/logout') {
        return jsonResponse(
          200,
          { success: true },
          { 'Set-Cookie': buildClearSessionCookie(isHttps) },
        );
      }

      if (request.method === 'POST' && pathname === '/generateFilteredImage') {
        const storedKeys = await loadKvAiKeys(env);
        const input = await parseFilterRequest(request);
        const result = await runAiImageEdit(env, input, storedKeys);
        const id = crypto.randomUUID().replace(/-/g, '');
        let storage: 'kv' | 'data-uri' = 'data-uri';
        let outputUrl = '';

        if (env.AI_CACHE && typeof env.AI_CACHE.put === 'function') {
          try {
            const copy = new Uint8Array(result.imageBytes.byteLength);
            copy.set(result.imageBytes);
            await env.AI_CACHE.put(`${AI_IMG_PREFIX}${id}`, copy.buffer, {
              expirationTtl: AI_IMG_TTL_SECONDS,
              metadata: { contentType: result.mimeType },
            });
            storage = 'kv';
            const isLocketModule =
              String(request.headers.get('X-YangDvu-Module') || '').trim() === 'YangDvu_Locket_AI';
            outputUrl = isLocketModule
              ? `https://api.locketcamera.com/media/ydv_${id}.jpg`
              : `${reqUrl.origin}/ai-img/${id}`;
          } catch {
            storage = 'data-uri';
          }
        }

        const dataUri = `data:${result.mimeType};base64,${bytesToBase64(result.imageBytes)}`;
        if (!outputUrl) {
          outputUrl = dataUri;
        }

        const payload = buildLocketFilterResponse(outputUrl, {
          provider: result.provider,
          model: result.model,
          canonicalFilterId: result.canonicalFilterId,
          attempts: result.attempts,
          storage,
        });
        return jsonResponse(200, payload, { 'Access-Control-Allow-Origin': '*' });
      }

      if (request.method === 'GET' && pathname.startsWith('/ai-img/')) {
        const id = pathname.slice('/ai-img/'.length).trim();
        if (!/^[a-f0-9]{16,64}$/i.test(id)) {
          return textResponse(400, 'text/plain; charset=utf-8', 'Invalid image id');
        }
        if (!env.AI_CACHE || typeof env.AI_CACHE.getWithMetadata !== 'function') {
          return textResponse(404, 'text/plain; charset=utf-8', 'AI cache unavailable');
        }
        const entry = await env.AI_CACHE.getWithMetadata<{ contentType?: string }>(
          `${AI_IMG_PREFIX}${id}`,
          'arrayBuffer',
        );
        if (!entry || !entry.value) {
          return textResponse(404, 'text/plain; charset=utf-8', 'Image expired or not found');
        }
        const mimeType = entry.metadata?.contentType || 'image/png';
        return new Response(entry.value, {
          status: 200,
          headers: {
            'Content-Type': mimeType,
            'Cache-Control': 'public, max-age=3600',
            'Access-Control-Allow-Origin': '*',
          },
        });
      }

      if ((request.method === 'GET' || request.method === 'POST') && pathname === '/dns-query') {
        const mitmCfg = await loadKvMitmConfig(env);
        return await handleDohRequest(request, mitmCfg.mitmPublicIp);
      }

      if (request.method === 'GET' && (pathname === '/dns/direct.mobileconfig' || pathname === '/install')) {
        const mitmCfg = await loadKvMitmConfig(env);
        const caDerB64 = extractCertDerBase64(mitmCfg.caCertPem);
        if (!mitmCfg.mitmPublicIp || !caDerB64) {
          return textResponse(
            404,
            'text/plain; charset=utf-8',
            'Chế độ Direct DNS (Không cần Shadowrocket) chưa được cấu hình IP MITM và Root CA trên server.',
          );
        }
        const username = (reqUrl.searchParams.get('user') || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '');
        const ipParam = (reqUrl.searchParams.get('ip') || '').trim();
        const dohUrl = isValidIpv4(ipParam)
          ? `${reqUrl.origin}/dns-query?ip=${encodeURIComponent(ipParam)}`
          : `${reqUrl.origin}/dns-query`;
        const generated = buildDirectMitmMobileconfig({
          dohUrl,
          caCertDerBase64: caDerB64,
          username: username || undefined,
        });
        return textResponse(
          200,
          'application/x-apple-aspen-config; charset=utf-8',
          generated.xml,
          generated.fileName,
        );
      }

      if (request.method === 'GET' && pathname === '/api/public/mitm-status') {
        const mitmCfg = await loadKvMitmConfig(env);
        const fp = mitmCfg.caCertPem ? await getCertSha256Hex(mitmCfg.caCertPem) : null;
        return jsonResponse(
          200,
          {
            configured: Boolean(mitmCfg.mitmPublicIp && mitmCfg.caCertPem),
            dohUrl: `${reqUrl.origin}/dns-query`,
            fingerprintSha256: fp,
            updatedAt: mitmCfg.updatedAt || null,
          },
          { 'Access-Control-Allow-Origin': '*' },
        );
      }

      if (
        request.method === 'GET' &&
        (pathname === '/setup' || pathname === '/cai-dat' || pathname === '/friends' || pathname === '/kich-hoat')
      ) {
        const rawDefaultDoh = typeof env.DNS_DOH_URL === 'string' ? env.DNS_DOH_URL.trim() : '';
        const safeDefaultDoh = validateHttpsUrl(rawDefaultDoh) ? rawDefaultDoh : '';
        const mitmCfg = await loadKvMitmConfig(env);
        const mitmReady = Boolean(mitmCfg.mitmPublicIp && extractCertDerBase64(mitmCfg.caCertPem));
        const fp = mitmReady ? (await getCertSha256Hex(mitmCfg.caCertPem)) || '' : '';
        const html = SETUP_HTML.replace(/__DEFAULT_DOH_URL__/g, safeDefaultDoh)
          .replace(/__DIRECT_MITM_READY__/g, mitmReady ? 'true' : 'false')
          .replace(/__DIRECT_MITM_DOH__/g, `${reqUrl.origin}/dns-query`)
          .replace(/__DIRECT_MITM_FP__/g, fp);
        return textResponse(200, 'text/html; charset=utf-8', html);
      }

      if (request.method === 'GET' && pathname === '/dns/download') {
        const dohParam = (reqUrl.searchParams.get('doh') || '').trim();
        const dohFallback = typeof env.DNS_DOH_URL === 'string' ? env.DNS_DOH_URL.trim() : '';
        const dohUrl = dohParam || dohFallback;
        const tier: DnsProfileTier = reqUrl.searchParams.get('tier') === 'basic' ? 'basic' : 'vip';
        const bypassVnBanks = reqUrl.searchParams.get('bypass') === '1';
        const username = (reqUrl.searchParams.get('user') || '').trim().replace(/[^a-zA-Z0-9_.-]/g, '');

        if (!validateHttpsUrl(dohUrl)) {
          return textResponse(400, 'text/plain; charset=utf-8', 'DoH URL không hợp lệ.');
        }
        const generated = buildSplitDnsMobileconfig({
          dohUrl,
          tier,
          username: username || undefined,
          bypassVnBanks,
        });
        return textResponse(
          200,
          'application/x-apple-aspen-config; charset=utf-8',
          generated.xml,
          generated.fileName,
        );
      }

      if (request.method === 'GET' && pathname.startsWith('/modules/js/')) {
        const scriptName = pathname.slice('/modules/js/'.length);
        if (!Object.prototype.hasOwnProperty.call(MODULE_SCRIPTS, scriptName)) {
          return textResponse(404, 'text/plain; charset=utf-8', 'Script not found');
        }
        let body = MODULE_SCRIPTS[scriptName];
        if (scriptName === 'locket_ai_filter.js') {
          const baseUrl = sanitizeBaseUrl(reqUrl.searchParams.get('base'), reqUrl.origin);
          body = body.replace(/__BASE_URL__/g, baseUrl);
        }
        return textResponse(200, 'application/javascript; charset=utf-8', body);
      }

      if (request.method === 'GET' && pathname.startsWith('/modules/')) {
        const modName = pathname.slice('/modules/'.length);
        if (!Object.prototype.hasOwnProperty.call(MODULES, modName)) {
          return textResponse(404, 'text/plain; charset=utf-8', 'Module not found');
        }
        const baseUrl = sanitizeBaseUrl(reqUrl.searchParams.get('base'), reqUrl.origin);
        const allFriends = reqUrl.searchParams.get('allFriends') === '1';
        let content = MODULES[modName]
          .replace(/__BASE_URL_ENC__/g, encodeURIComponent(baseUrl))
          .replace(/__BASE_URL__/g, baseUrl);
        if (allFriends) {
          content = content.replace('argument="all_friends=false"', 'argument="all_friends=true"');
        }
        return textResponse(200, 'text/plain; charset=utf-8', content, modName);
      }

      // --- Admin Authentication Gate ---
      const authorized = await isAuthorizedRequest(env, request.headers.get('cookie'));
      if (!authorized) {
        if (request.method === 'GET' && pathname === '/') {
          return textResponse(200, 'text/html; charset=utf-8', LOGIN_HTML);
        }
        return jsonResponse(401, {
          success: false,
          authRequired: true,
          error: 'Chưa đăng nhập Admin.',
        });
      }

      if (request.method === 'GET' && pathname === '/') {
        return textResponse(200, 'text/html; charset=utf-8', INDEX_HTML);
      }

      if (request.method === 'GET' && pathname === '/api/info') {
        const pool = getTokenPoolSummary(env);
        const storedKeys = await loadKvAiKeys(env);
        return jsonResponse(200, {
          success: true,
          app: 'YangDvu VIP',
          runtime: 'cloudflare-workers',
          authEnabled: isAuthEnabled(env),
          port: 443,
          lanMode: false,
          lanIps: [],
          defaultDohUrl: typeof env.DNS_DOH_URL === 'string' ? env.DNS_DOH_URL.trim() : '',
          retentionCheckMs: Number(env.LOCKET_RETENTION_CHECK_MS ?? 1100) || 1100,
          seedAccountCount: 0,
          pool,
          ai: getAiStatusSummary(env, storedKeys),
          aiPresets: AI_FILTER_PRESETS,
        });
      }

      if (pathname === '/api/ai/keys' && (request.method === 'GET' || request.method === 'POST' || request.method === 'DELETE')) {
        const body = request.method === 'GET' ? undefined : await readJsonBody(request);
        const out = await processAiKeyRequest({
          method: request.method,
          body,
          env,
          storage: 'kv',
          loadKeys: () => loadKvAiKeys(env),
          saveKeys: (data) => saveKvAiKeys(env, data),
        });
        out.payload.ai = getAiStatusSummary(env, out.nextStored);
        return jsonResponse(out.status, out.payload);
      }

      if (request.method === 'POST' && pathname === '/api/ai/edit') {
        const storedKeys = await loadKvAiKeys(env);
        const input = await parseFilterRequest(request);
        const result = await runAiImageEdit(env, input, storedKeys);
        const id = crypto.randomUUID().replace(/-/g, '');
        let storage: 'kv' | 'data-uri' = 'data-uri';
        let outputUrl = '';

        if (env.AI_CACHE && typeof env.AI_CACHE.put === 'function') {
          try {
            const copy = new Uint8Array(result.imageBytes.byteLength);
            copy.set(result.imageBytes);
            await env.AI_CACHE.put(`${AI_IMG_PREFIX}${id}`, copy.buffer, {
              expirationTtl: AI_IMG_TTL_SECONDS,
              metadata: { contentType: result.mimeType },
            });
            storage = 'kv';
            const isLocketModule =
              String(request.headers.get('X-YangDvu-Module') || '').trim() === 'YangDvu_Locket_AI';
            outputUrl = isLocketModule
              ? `https://api.locketcamera.com/media/ydv_${id}.jpg`
              : `${reqUrl.origin}/ai-img/${id}`;
          } catch {
            storage = 'data-uri';
          }
        }

        const dataUri = `data:${result.mimeType};base64,${bytesToBase64(result.imageBytes)}`;
        if (!outputUrl) {
          outputUrl = dataUri;
        }

        const payload = buildLocketFilterResponse(outputUrl, {
          provider: result.provider,
          model: result.model,
          canonicalFilterId: result.canonicalFilterId,
          attempts: result.attempts,
          storage,
        });
        payload.imageDataUri = dataUri;
        payload.promptUsed = result.promptUsed;
        payload.outputBytes = result.imageBytes.length;
        return jsonResponse(200, payload);
      }

      if (request.method === 'POST' && pathname === '/api/resolve') {
        const body = await readJsonBody(request);
        const target = typeof body.target === 'string' ? body.target : '';
        const resolved = await resolveTarget(target, env, []);
        return jsonResponse(resolved.uid ? 200 : 400, { success: Boolean(resolved.uid), resolved });
      }

      if (request.method === 'POST' && pathname === '/api/status') {
        const body = await readJsonBody(request);
        const target = typeof body.target === 'string' ? body.target : '';
        const slot = typeof body.slot === 'string' ? body.slot : 'auto';
        const resolved = await resolveTarget(target, env, []);
        if (!resolved.uid) {
          return jsonResponse(400, { success: false, resolved, error: resolved.error || 'Không tìm thấy UID.' });
        }
        const pool = selectTokenPool(env, slot);
        const status = await checkStatus(resolved.uid, pool[0].config, rcBase);
        return jsonResponse(200, { success: true, resolved, status });
      }

      if (request.method === 'POST' && pathname === '/api/activate') {
        const body = await readJsonBody(request);
        const target = typeof body.target === 'string' ? body.target : '';
        const slot = typeof body.slot === 'string' ? body.slot : 'auto';
        const mode = body.mode === 'burst' ? 'burst' : 'normal';
        const pulses = Number(body.pulses ?? 5);
        const intervalMs = Number(body.intervalMs ?? 1600);

        const resolved = await resolveTarget(target, env, []);
        if (!resolved.uid) {
          return jsonResponse(400, { success: false, resolved, error: resolved.error || 'Không tìm thấy UID.' });
        }

        const pool = selectTokenPool(env, slot);
        const retentionCheckMs =
          slot === 'auto' ? Math.max(0, Number(env.LOCKET_RETENTION_CHECK_MS ?? 1100) || 1100) : 0;

        const result =
          mode === 'burst'
            ? await burstResyncWithPool(resolved.uid, pool, rcBase, { pulses, intervalMs })
            : await injectGoldWithPool(resolved.uid, pool, rcBase, { retentionCheckMs });

        return jsonResponse(200, { success: result.success, resolved, result });
      }

      if (request.method === 'POST' && pathname === '/api/dns/generate') {
        const body = await readJsonBody(request);
        const tier: DnsProfileTier = body.tier === 'basic' ? 'basic' : 'vip';
        const format = body.format === 'hosts' ? 'hosts' : 'mobileconfig';
        const dohUrl =
          typeof body.dohUrl === 'string' && body.dohUrl.trim()
            ? body.dohUrl.trim()
            : typeof env.DNS_DOH_URL === 'string'
              ? env.DNS_DOH_URL.trim()
              : '';
        const username =
          typeof body.username === 'string' ? body.username.trim().replace(/[^a-zA-Z0-9_.-]/g, '') : undefined;
        const bypassVnBanks = Boolean(body.bypassVnBanks);

        if (format === 'hosts') {
          const content = buildHostsFile(tier);
          const fileName = `YangDvuVIP_${tier}.hosts`;
          return jsonResponse(200, { success: true, format, fileName, content });
        }

        if (!validateHttpsUrl(dohUrl)) {
          return jsonResponse(400, {
            success: false,
            error: 'Vui lòng nhập DoH URL hợp lệ (https://...) của riêng bạn trước khi tạo .mobileconfig.',
          });
        }

        const generated = buildSplitDnsMobileconfig({
          dohUrl,
          tier,
          username: username || undefined,
          bypassVnBanks,
        });
        const validation = validateMobileconfigXml(generated.xml, { allowOnDemandRules: bypassVnBanks });
        if (!validation.valid) {
          return jsonResponse(400, { success: false, error: validation.errors.join('; ') });
        }

        return jsonResponse(200, {
          success: true,
          format,
          fileName: generated.fileName,
          domainCount: generated.domainCount,
          content: generated.xml,
        });
      }

      if (request.method === 'GET' && pathname === '/api/mitm/config') {
        const cfg = await loadKvMitmConfig(env);
        const fp = cfg.caCertPem ? await getCertSha256Hex(cfg.caCertPem) : null;
        return jsonResponse(200, {
          success: true,
          mitmPublicIp: cfg.mitmPublicIp,
          hasCaCert: Boolean(cfg.caCertPem),
          fingerprintSha256: fp,
          updatedAt: cfg.updatedAt,
          dohUrl: `${reqUrl.origin}/dns-query`,
          directDownloadUrl: `${reqUrl.origin}/dns/direct.mobileconfig`,
        });
      }

      if (request.method === 'POST' && pathname === '/api/mitm/config') {
        const body = await readJsonBody(request, 128 * 1024);
        const current = await loadKvMitmConfig(env);
        const rawIp = typeof body.mitmPublicIp === 'string' ? body.mitmPublicIp.trim() : current.mitmPublicIp;
        const rawPem = typeof body.caCertPem === 'string' ? body.caCertPem.trim() : current.caCertPem;

        if (!isValidIpv4(rawIp)) {
          return jsonResponse(400, { success: false, error: 'IPv4 MITM không hợp lệ.' });
        }
        if (!extractCertDerBase64(rawPem)) {
          return jsonResponse(400, { success: false, error: 'CA Certificate PEM không hợp lệ (chỉ dán chứng chỉ công khai -----BEGIN CERTIFICATE-----).' });
        }
        const nextCfg = {
          mitmPublicIp: rawIp,
          caCertPem: rawPem,
          updatedAt: new Date().toISOString(),
        };
        await saveKvMitmConfig(env, nextCfg);
        const fp = await getCertSha256Hex(rawPem);
        return jsonResponse(200, {
          success: true,
          mitmPublicIp: nextCfg.mitmPublicIp,
          hasCaCert: true,
          fingerprintSha256: fp,
          updatedAt: nextCfg.updatedAt,
          dohUrl: `${reqUrl.origin}/dns-query`,
          directDownloadUrl: `${reqUrl.origin}/dns/direct.mobileconfig`,
        });
      }

      if (request.method === 'DELETE' && pathname === '/api/mitm/config') {
        await saveKvMitmConfig(env, { mitmPublicIp: '', caCertPem: '', updatedAt: '' });
        return jsonResponse(200, { success: true });
      }

      return jsonResponse(404, { success: false, error: 'Endpoint không tồn tại.' });
    } catch (err) {
      return jsonResponse(500, {
        success: false,
        error: err instanceof Error ? err.message : 'Lỗi máy chủ Cloudflare Worker.',
      });
    }
  },
};
