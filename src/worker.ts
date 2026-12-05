import {
  burstResyncWithPool,
  checkStatus,
  getTokenPoolSummary,
  injectGoldWithPool,
  resolveTarget,
  selectTokenPool,
} from './core/activator.js';
import {
  buildHostsFile,
  buildSplitDnsMobileconfig,
  validateHttpsUrl,
  validateMobileconfigXml,
  type DnsProfileTier,
} from './core/dns.js';
import type { EnvConfig } from './core/types.js';
import { INDEX_HTML, MODULES, MODULE_SCRIPTS } from './generated/staticAssets.js';

function jsonResponse(status: number, payload: unknown): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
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
      if (request.method === 'GET' && pathname === '/') {
        return textResponse(200, 'text/html; charset=utf-8', INDEX_HTML);
      }

      if (request.method === 'GET' && pathname === '/api/info') {
        const pool = getTokenPoolSummary(env);
        return jsonResponse(200, {
          success: true,
          app: 'YangDvu VIP',
          runtime: 'cloudflare-workers',
          port: 443,
          lanMode: false,
          lanIps: [],
          defaultDohUrl: typeof env.DNS_DOH_URL === 'string' ? env.DNS_DOH_URL.trim() : '',
          retentionCheckMs: Number(env.LOCKET_RETENTION_CHECK_MS ?? 1100) || 1100,
          seedAccountCount: 0,
          pool,
        });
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

      if (request.method === 'GET' && pathname === '/dns/download') {
        const dohUrl = (reqUrl.searchParams.get('doh') || '').trim();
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
          generated.fileName
        );
      }

      if (request.method === 'GET' && pathname.startsWith('/modules/js/')) {
        const scriptName = pathname.slice('/modules/js/'.length);
        if (!Object.prototype.hasOwnProperty.call(MODULE_SCRIPTS, scriptName)) {
          return textResponse(404, 'text/plain; charset=utf-8', 'Script not found');
        }
        return textResponse(200, 'application/javascript; charset=utf-8', MODULE_SCRIPTS[scriptName]);
      }

      if (request.method === 'GET' && pathname.startsWith('/modules/')) {
        const modName = pathname.slice('/modules/'.length);
        if (!Object.prototype.hasOwnProperty.call(MODULES, modName)) {
          return textResponse(404, 'text/plain; charset=utf-8', 'Module not found');
        }
        const baseUrl = sanitizeBaseUrl(reqUrl.searchParams.get('base'), reqUrl.origin);
        const allFriends = reqUrl.searchParams.get('allFriends') === '1';
        let content = MODULES[modName].replace(/__BASE_URL__/g, baseUrl);
        if (allFriends) {
          content = content.replace('argument="all_friends=false"', 'argument="all_friends=true"');
        }
        return textResponse(200, 'text/plain; charset=utf-8', content, modName);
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
