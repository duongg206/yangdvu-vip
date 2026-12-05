import type {
  BurstResyncOptions,
  EnvConfig,
  GoldStatusResult,
  InjectGoldResult,
  LocketSeedAccount,
  PoolTokenEntry,
  ResolvedLocketTarget,
  TokenConfig,
  TokenPoolSummaryItem,
} from './types.js';
import { resolveUsernameViaFirebase } from './firebaseLookup.js';

const BASE_REVENUECAT_HEADERS: Record<string, string> = {
  'Content-Type': 'application/json',
  Accept: '*/*',
  'X-Platform': 'iOS',
  'X-Platform-Version': 'Version 26.2 (Build 23C55)',
  'X-Platform-Device': 'iPhone15,3',
  'X-Platform-Flavor': 'native',
  'X-Version': '5.41.0',
  'X-Client-Version': '2.32.2',
  'X-Client-Bundle-ID': 'com.locket.Locket',
  'X-Client-Build-Version': '3',
  'X-StoreKit2-Enabled': 'true',
  'X-StoreKit-Version': '2',
  'X-Observer-Mode-Enabled': 'false',
  'X-Is-Sandbox': 'false',
  'X-Storefront': 'VNM',
  'X-Apple-Device-Identifier': '39A73C25-1E05-4350-ADA7-5CD3FE1079E8',
  'X-Preferred-Locales': 'vi_KR,ko_KR,en_KR',
  'X-Nonce': 'w0Mlb6+AmV4WYuVv',
  'X-Is-Backgrounded': 'false',
  'X-Retry-Count': '0',
  'X-Is-Debug-Build': 'false',
  'User-Agent': 'Locket/3 CFNetwork/3860.300.31 Darwin/25.2.0',
  'Accept-Language': 'vi-VN,vi;q=0.9',
  Pragma: 'no-cache',
  'Cache-Control': 'no-cache',
  'X-RevenueCat-ETag': '',
};

function stripBomAndTrim(raw: unknown): string {
  return typeof raw === 'string' ? raw.replace(/^\uFEFF/, '').trim() : '';
}

function tryJoinChunks(env: Record<string, unknown>, keys: string[]): string {
  return keys
    .map((k) => (typeof env[k] === 'string' ? (env[k] as string) : ''))
    .filter(Boolean)
    .join('')
    .replace(/^\uFEFF/, '')
    .trim();
}

function validateTokenObject(raw: unknown, label: string): TokenConfig {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error(`${label} phải là JSON object.`);
  }
  const cfg = raw as Record<string, unknown>;
  for (const key of [
    'name',
    'fetch_token',
    'app_transaction',
    'hash_params',
    'hash_headers',
    'authorization',
    'product_id',
    'price',
    'normal_duration',
  ]) {
    if (key in cfg && cfg[key] !== undefined && typeof cfg[key] !== 'string') {
      throw new Error(`Sai kiểu dữ liệu trường ${key} trong ${label}.`);
    }
  }
  if ('is_sandbox' in cfg && cfg.is_sandbox !== undefined && typeof cfg.is_sandbox !== 'boolean') {
    throw new Error(`is_sandbox phải là boolean trong ${label}.`);
  }
  for (const key of ['authorization', 'hash_params', 'hash_headers']) {
    const val = String(cfg[key] || '');
    if (val.includes('\r') || val.includes('\n')) {
      throw new Error(`Ký tự xuống dòng không hợp lệ trong ${label}.${key}.`);
    }
  }
  const fetchToken = String(cfg.fetch_token || '').trim();
  const appTx = String(cfg.app_transaction || '').trim();
  if (!fetchToken || !appTx) {
    throw new Error(`${label} thiếu fetch_token hoặc app_transaction.`);
  }
  return {
    ...(cfg as unknown as TokenConfig),
    fetch_token: fetchToken,
    app_transaction: appTx,
    authorization: String(cfg.authorization || '').trim(),
  };
}

function parseTokenSlotText(rawText: string, slotPrefix: string): PoolTokenEntry[] {
  if (!rawText) return [];
  let data: unknown;
  try {
    data = JSON.parse(rawText.replace(/^\uFEFF/, ''));
  } catch {
    throw new Error(`JSON không hợp lệ trong ${slotPrefix}.`);
  }
  if (Array.isArray(data)) {
    return data.map((item, idx) => ({
      slot: `${slotPrefix}[${idx}]`,
      config: validateTokenObject(item, `${slotPrefix}[${idx}]`),
    }));
  }
  return [{ slot: slotPrefix, config: validateTokenObject(data, slotPrefix) }];
}

export function loadTokenPool(env: EnvConfig): PoolTokenEntry[] {
  const envMap = env as Record<string, unknown>;
  const rawEntries: PoolTokenEntry[] = [];

  for (let i = 1; i <= 10; i++) {
    const baseKey = `LOCKET_TOKEN_POOL_${i}`;
    const direct = stripBomAndTrim(envMap[baseKey]);
    const combined =
      direct ||
      tryJoinChunks(envMap, [`${baseKey}_1`, `${baseKey}_2`, `${baseKey}_3`, `${baseKey}_4`]);
    if (combined) {
      rawEntries.push(...parseTokenSlotText(combined, `pool_${i}`));
    }
  }

  const directPool = stripBomAndTrim(envMap.TOKEN_POOL);
  if (directPool) {
    rawEntries.push(...parseTokenSlotText(directPool, 'token_pool'));
  } else {
    const poolKeys = ['TOKEN_POOL_1', 'TOKEN_POOL_2', 'TOKEN_POOL_3', 'TOKEN_POOL_4', 'TOKEN_POOL_5'];
    if (poolKeys.some((k) => Boolean(stripBomAndTrim(envMap[k])))) {
      const joined = tryJoinChunks(envMap, poolKeys);
      let joinedEntries: PoolTokenEntry[] | null = null;
      try {
        joinedEntries = parseTokenSlotText(joined, 'token_pool');
      } catch {
        joinedEntries = null;
      }
      if (joinedEntries && joinedEntries.length > 0) {
        rawEntries.push(...joinedEntries);
      } else {
        for (const k of poolKeys) {
          const piece = stripBomAndTrim(envMap[k]);
          if (piece) {
            rawEntries.push(...parseTokenSlotText(piece, k.toLowerCase()));
          }
        }
      }
    }
  }

  const combined =
    stripBomAndTrim(env.LOCKET_TOKEN_CONFIG) ||
    tryJoinChunks(envMap, [
      'LOCKET_TOKEN_CONFIG_1',
      'LOCKET_TOKEN_CONFIG_2',
      'LOCKET_TOKEN_CONFIG_3',
      'LOCKET_TOKEN_CONFIG_4',
    ]);
  if (combined) {
    rawEntries.push(...parseTokenSlotText(combined, 'primary'));
  }

  if (rawEntries.length === 0) {
    throw new Error('Thiếu LOCKET_TOKEN_CONFIG hoặc TOKEN_POOL trong .env.');
  }

  const fallbackAuth =
    rawEntries.find((entry) => Boolean(entry.config.authorization))?.config.authorization || '';
  if (!fallbackAuth) {
    throw new Error('Token pool thiếu RevenueCat authorization (Bearer appl_...).');
  }

  const seenFetchTokens = new Set<string>();
  const deduped: PoolTokenEntry[] = [];
  for (const entry of rawEntries) {
    if (seenFetchTokens.has(entry.config.fetch_token)) continue;
    seenFetchTokens.add(entry.config.fetch_token);
    deduped.push({
      slot: entry.slot,
      config: {
        ...entry.config,
        authorization: entry.config.authorization || fallbackAuth,
      },
    });
  }

  deduped.sort((a, b) => Number(Boolean(a.config.is_sandbox)) - Number(Boolean(b.config.is_sandbox)));
  return deduped;
}

export function selectTokenPool(env: EnvConfig, preferredSlot?: string): PoolTokenEntry[] {
  const pool = loadTokenPool(env);
  const slotKey = (preferredSlot || '').trim();
  if (!slotKey || slotKey === 'auto' || slotKey === 'all') {
    return pool;
  }
  if (slotKey === 'production' || slotKey === 'prod') {
    const prod = pool.filter((e) => !e.config.is_sandbox);
    return prod.length > 0 ? prod : pool;
  }
  if (slotKey === 'sandbox') {
    const sb = pool.filter((e) => Boolean(e.config.is_sandbox));
    return sb.length > 0 ? sb : pool;
  }
  const exact = pool.filter((e) => e.slot === slotKey);
  return exact.length > 0 ? exact : pool;
}

export function extractReceiptInfo(fetchToken: string): Record<string, unknown> {
  if (typeof fetchToken !== 'string') return {};
  try {
    const parts = fetchToken.split('.');
    if (parts.length < 2) return {};
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const json = atob(padded);
    const parsed = JSON.parse(json) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function getTokenPoolSummary(env: EnvConfig): TokenPoolSummaryItem[] {
  try {
    return loadTokenPool(env).map((entry) => {
      const info = extractReceiptInfo(entry.config.fetch_token);
      return {
        slot: entry.slot,
        name: entry.config.name || entry.slot,
        isSandbox: Boolean(entry.config.is_sandbox),
        productId:
          entry.config.product_id ||
          (typeof info.productId === 'string' ? info.productId : null),
      };
    });
  } catch {
    return [];
  }
}

export function parseTimestamp(value: unknown): number | null {
  if (typeof value !== 'string' || !value) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms / 1000 : null;
}

function buildRevenueCatHeaders(tokenConfig: TokenConfig): Record<string, string> {
  const headers: Record<string, string> = {
    ...BASE_REVENUECAT_HEADERS,
    Authorization: tokenConfig.authorization,
    'X-Is-Sandbox': String(Boolean(tokenConfig.is_sandbox)).toLowerCase(),
  };
  if (tokenConfig.hash_headers) {
    headers['X-Headers-Hash'] = tokenConfig.hash_headers;
  }
  return headers;
}

export function normalizeTargetInput(rawInput: string): {
  username: string | null;
  uid: string | null;
  inviteLink: string | null;
} {
  if (typeof rawInput !== 'string') return { username: null, uid: null, inviteLink: null };
  let cleaned = rawInput.trim();
  if (!cleaned) return { username: null, uid: null, inviteLink: null };

  if (/^[A-Za-z0-9]{28}$/.test(cleaned)) {
    return { username: null, uid: cleaned, inviteLink: null };
  }

  if (cleaned.includes('://') || cleaned.includes('/')) {
    let parsed: URL;
    try {
      parsed = new URL(cleaned.includes('://') ? cleaned : `https://${cleaned}`);
    } catch {
      return { username: null, uid: null, inviteLink: null };
    }

    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol === 'https:' && host === 'locket.page.link') {
      if (parsed.username || parsed.password || parsed.port) {
        return { username: null, uid: null, inviteLink: null };
      }
      const links = parsed.searchParams.getAll('link');
      if (links.length !== 1) return { username: null, uid: null, inviteLink: null };
      let inner: URL;
      try {
        inner = new URL(links[0]);
      } catch {
        return { username: null, uid: null, inviteLink: null };
      }
      const innerHost = inner.hostname.toLowerCase();
      if (!['locket.cam', 'locket.camera', 'www.locket.cam'].includes(innerHost)) {
        return { username: null, uid: null, inviteLink: null };
      }
      return normalizeTargetInput(links[0]);
    }

    if (
      !['http:', 'https:'].includes(parsed.protocol) ||
      !['locket.cam', 'locket.camera', 'www.locket.cam'].includes(host) ||
      parsed.username ||
      parsed.password ||
      parsed.port
    ) {
      return { username: null, uid: null, inviteLink: null };
    }

    let pathname = parsed.pathname;
    try {
      pathname = decodeURIComponent(pathname);
    } catch {
      return { username: null, uid: null, inviteLink: null };
    }

    const inviteMatch = pathname.match(/^\/invites\/([A-Za-z0-9]{28})\/?$/);
    if (inviteMatch) {
      return { username: null, uid: inviteMatch[1], inviteLink: parsed.toString() };
    }

    const signedInvite = pathname.match(/^\/invites\/([A-Za-z0-9]{28})[a-f0-9]{16}\/?$/);
    if (
      signedInvite &&
      host === 'locket.camera' &&
      parsed.searchParams.get('type') === 'UsernameLink'
    ) {
      return { username: null, uid: signedInvite[1], inviteLink: parsed.toString() };
    }

    if (/^\/links\/[A-Za-z0-9_-]+\/?$/i.test(pathname)) {
      return { username: null, uid: null, inviteLink: parsed.toString() };
    }

    const profileMatch = pathname.match(/^\/@?([A-Za-z0-9_.-]+)\/?$/);
    if (!profileMatch || profileMatch[1] === 'invites' || profileMatch[1] === 'links') {
      return { username: null, uid: null, inviteLink: null };
    }
    cleaned = profileMatch[1];
  } else {
    cleaned = cleaned.replace(/^@+/, '');
  }

  if (!/^[A-Za-z0-9_.-]+$/.test(cleaned)) {
    return { username: null, uid: null, inviteLink: null };
  }

  if (/^[A-Za-z0-9]{28}$/.test(cleaned)) {
    return { username: null, uid: cleaned, inviteLink: null };
  }

  return { username: cleaned, uid: null, inviteLink: null };
}

function extractUidFromText(text: string): string | null {
  if (!text) return null;
  const normalized = text.replace(/\\\//g, '/');
  const matches = normalized.match(/(?:https?:\/\/|locketcam:\/\/)[^\s"'<>]+/g) || [];
  for (const candidate of matches) {
    const direct = normalizeTargetInput(candidate);
    if (direct.uid) return direct.uid;
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'locketcam:' && parsed.hostname === 'link') {
        const links = parsed.searchParams.getAll('link');
        for (let link of links) {
          for (let pass = 0; pass < 2; pass++) {
            const inner = normalizeTargetInput(link);
            if (inner.uid) return inner.uid;
            try {
              link = decodeURIComponent(link);
            } catch {
              break;
            }
          }
        }
      }
    } catch {
      // ignore malformed URL
    }
  }
  const cdnMatch = normalized.match(/users(?:%2F|\/)([A-Za-z0-9]{28})(?:%2F|\/)/i);
  if (cdnMatch) return cdnMatch[1];
  const deepInviteMatch = normalized.match(/\/invites\/([A-Za-z0-9]{28})/i);
  if (deepInviteMatch) return deepInviteMatch[1];
  return null;
}

function extractOgMeta(htmlText: string, property: string): string | undefined {
  const re = new RegExp(`<meta[^>]+property=["']${property}["'][^>]+content=["']([^"']+)["']`, 'i');
  const m = htmlText.match(re);
  if (m) return m[1];
  const rev = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+property=["']${property}["']`, 'i');
  return htmlText.match(rev)?.[1];
}

async function resolveInviteUrl(inviteUrl: string): Promise<ResolvedLocketTarget> {
  try {
    const res = await fetch(inviteUrl, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
      },
    });
    const htmlText = res.ok ? await res.text() : '';
    const uid = extractUidFromText(res.url) || extractUidFromText(htmlText);
    if (!uid) {
      return {
        uid: null,
        username: null,
        httpStatus: res.status,
        error: 'Không tách được UID 28 ký tự từ link mời Locket này.',
      };
    }
    const ogTitle = extractOgMeta(htmlText, 'og:title');
    const ogImage = extractOgMeta(htmlText, 'og:image') || null;
    const strippedTitle = ogTitle ? ogTitle.replace(/\s+on\s+Locket.*$/i, '').trim() : '';
    const cleanName =
      strippedTitle && !/^add\s*me$/i.test(strippedTitle)
        ? strippedTitle
        : 'Tài khoản Locket (qua Link Invite)';

    return {
      uid,
      username: null,
      name: cleanName,
      avatar: ogImage,
      source: 'invite',
      httpStatus: res.status,
    };
  } catch (err) {
    return {
      uid: null,
      username: null,
      error: err instanceof Error ? err.message : 'Lỗi kết nối khi mở link mời Locket.',
    };
  }
}

export async function resolveTarget(
  targetInput: string,
  env: EnvConfig = {},
  seedAccounts: LocketSeedAccount[] = []
): Promise<ResolvedLocketTarget> {
  const { username, uid, inviteLink } = normalizeTargetInput(targetInput);
  if (uid) {
    return {
      uid,
      username,
      name: `UID ${uid.slice(0, 8)}...`,
      source: inviteLink ? 'invite' : 'uid',
    };
  }

  if (inviteLink && !username) {
    return await resolveInviteUrl(inviteLink);
  }

  if (!username) {
    return { uid: null, username: null, error: 'Đầu vào không hợp lệ. Nhập @username, link Locket hoặc UID 28 ký tự.' };
  }

  const locketWebBase =
    typeof env.LOCKET_WEB_BASE === 'string' && env.LOCKET_WEB_BASE.trim()
      ? env.LOCKET_WEB_BASE.trim()
      : 'https://locket.cam';
  const base = locketWebBase.replace(/\/+$/, '');
  const profileUrl = `${base}/${encodeURIComponent(username)}`;

  const headerProfiles: Record<string, string>[] = [
    {
      'User-Agent':
        'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
      'Cache-Control': 'no-cache',
    },
    {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9',
      Referer: `${base}/`,
    },
  ];

  let lastStatus = 0;
  let lastErrorMsg = 'Lỗi kết nối khi phân giải UID.';

  for (let attempt = 0; attempt < headerProfiles.length; attempt++) {
    try {
      const res = await fetch(profileUrl, {
        method: 'GET',
        redirect: 'follow',
        headers: headerProfiles[attempt],
      });
      lastStatus = res.status;

      if (res.status === 404) {
        if (seedAccounts.length > 0) {
          const fb = await resolveUsernameViaFirebase(username, seedAccounts, env);
          if (fb?.uid) return fb;
        }
        return {
          uid: null,
          username,
          notFound: true,
          httpStatus: 404,
          error: `Không tìm thấy tài khoản @${username} trên Locket!`,
        };
      }

      if (res.status === 200) {
        const htmlText = await res.text();
        const resolvedUid = extractUidFromText(res.url) || extractUidFromText(htmlText);
        if (resolvedUid) {
          const ogTitle = extractOgMeta(htmlText, 'og:title');
          const ogImage = extractOgMeta(htmlText, 'og:image') || null;
          const strippedTitle = ogTitle ? ogTitle.replace(/\s+on\s+Locket.*$/i, '').trim() : '';
          const cleanName =
            strippedTitle && !/^add\s*me$/i.test(strippedTitle)
              ? strippedTitle
              : `User @${username}`;

          return {
            uid: resolvedUid,
            username,
            name: cleanName,
            avatar: ogImage,
            source: 'web',
            httpStatus: 200,
          };
        }
      }

      lastErrorMsg =
        res.status === 403 || res.status === 429
          ? `locket.cam tạm chặn truy cập (HTTP ${res.status}). Hãy dán link mời locket.cam/invites/... hoặc thêm acc mồi vào accounts.txt.`
          : `Lỗi truy cập locket.cam (HTTP ${res.status}).`;

      if ((res.status === 403 || res.status === 429 || res.status >= 500) && attempt + 1 < headerProfiles.length) {
        await new Promise((r) => setTimeout(r, 250));
        continue;
      }
      break;
    } catch (err) {
      lastErrorMsg = err instanceof Error ? err.message : 'Lỗi kết nối khi phân giải UID.';
      if (attempt + 1 < headerProfiles.length) {
        await new Promise((r) => setTimeout(r, 250));
        continue;
      }
    }
  }

  if (seedAccounts.length > 0) {
    const fb = await resolveUsernameViaFirebase(username, seedAccounts, env);
    if (fb?.uid) return fb;
  }

  return {
    uid: null,
    username,
    httpStatus: lastStatus || undefined,
    error: lastErrorMsg,
  };
}

export async function checkStatus(
  uid: string,
  tokenConfig: TokenConfig,
  revenueCatBase = 'https://api.revenuecat.com'
): Promise<GoldStatusResult> {
  const base = revenueCatBase.replace(/\/+$/, '');
  const url = `${base}/v1/subscribers/${encodeURIComponent(uid)}`;
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: buildRevenueCatHeaders(tokenConfig),
    });
    if (res.status < 200 || res.status >= 300) {
      return {
        state: 'ERROR',
        active: false,
        expires: null,
        expiresTimestamp: null,
        reason: `HTTP ${res.status}`,
      };
    }

    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    const subscriber =
      data && typeof data.subscriber === 'object' && data.subscriber
        ? (data.subscriber as Record<string, unknown>)
        : null;
    const entitlements =
      subscriber && typeof subscriber.entitlements === 'object' && subscriber.entitlements
        ? (subscriber.entitlements as Record<string, unknown>)
        : null;

    if (!entitlements) {
      return {
        state: 'UNKNOWN',
        active: false,
        expires: null,
        expiresTimestamp: null,
        reason: 'Dữ liệu subscription không hợp lệ.',
      };
    }

    if (!('Gold' in entitlements)) {
      return {
        state: 'INACTIVE',
        active: false,
        expires: null,
        expiresTimestamp: null,
        reason: 'Chưa có gói Gold',
      };
    }

    const gold = entitlements.Gold as Record<string, unknown> | null;
    if (!gold || typeof gold !== 'object' || !('expires_date' in gold)) {
      return {
        state: 'UNKNOWN',
        active: false,
        expires: null,
        expiresTimestamp: null,
        reason: 'Payload entitlement Gold không hợp lệ.',
      };
    }

    const expiry = gold.expires_date;
    if (expiry === null) {
      return {
        state: 'ACTIVE',
        active: true,
        expired: false,
        expires: null,
        expiresTimestamp: null,
      };
    }

    const stamp = parseTimestamp(expiry);
    if (stamp === null) {
      return {
        state: 'UNKNOWN',
        active: false,
        expires: null,
        expiresTimestamp: null,
        reason: 'Định dạng expires_date không hợp lệ.',
      };
    }

    const active = stamp > Date.now() / 1000;
    return {
      state: active ? 'ACTIVE' : 'EXPIRED',
      active,
      expired: !active,
      expires: String(expiry),
      expiresTimestamp: stamp,
      reason: active ? '' : 'Gói Gold đã hết hạn',
    };
  } catch {
    return {
      state: 'UNKNOWN',
      active: false,
      expires: null,
      expiresTimestamp: null,
      reason: 'Không xác nhận được trạng thái từ RevenueCat.',
    };
  }
}

function parseGoldFromSubscriberPayload(data: unknown): GoldStatusResult | null {
  const subscriber =
    data && typeof data === 'object' && 'subscriber' in data && (data as Record<string, unknown>).subscriber
      ? ((data as Record<string, unknown>).subscriber as Record<string, unknown>)
      : null;
  const entitlements =
    subscriber && typeof subscriber.entitlements === 'object' && subscriber.entitlements
      ? (subscriber.entitlements as Record<string, unknown>)
      : null;
  if (!entitlements || !('Gold' in entitlements)) return null;
  const gold = entitlements.Gold as Record<string, unknown> | null;
  if (!gold || typeof gold !== 'object' || !('expires_date' in gold)) return null;

  const expiry = gold.expires_date;
  if (expiry === null) {
    return { state: 'ACTIVE', active: true, expired: false, expires: null, expiresTimestamp: null };
  }
  const stamp = parseTimestamp(expiry);
  if (stamp === null) return null;
  const active = stamp > Date.now() / 1000;
  return {
    state: active ? 'ACTIVE' : 'EXPIRED',
    active,
    expired: !active,
    expires: String(expiry),
    expiresTimestamp: stamp,
    reason: active ? '' : 'Gói Gold đã hết hạn',
  };
}

export async function injectGold(
  uid: string,
  tokenConfig: TokenConfig,
  revenueCatBase = 'https://api.revenuecat.com',
  options?: { retryOn529?: boolean }
): Promise<InjectGoldResult> {
  const base = revenueCatBase.replace(/\/+$/, '');
  const receiptUrl = `${base}/v1/receipts`;
  const receiptInfo = extractReceiptInfo(tokenConfig.fetch_token);
  const productId =
    tokenConfig.product_id ||
    (typeof receiptInfo.productId === 'string' ? receiptInfo.productId : '') ||
    'locket_1600_1y';

  const price = productId.includes('1y')
    ? tokenConfig.price || '16.00'
    : tokenConfig.price || '1.99';
  const normalDuration = productId.includes('1y')
    ? tokenConfig.normal_duration || 'P1Y'
    : tokenConfig.normal_duration || 'P1M';

  const body = {
    product_id: productId,
    fetch_token: tokenConfig.fetch_token,
    app_transaction: tokenConfig.app_transaction,
    app_user_id: uid,
    is_restore: true,
    store_country: 'VNM',
    currency: 'USD',
    price,
    normal_duration: normalDuration,
    subscription_group_id: '21419447',
    observer_mode: false,
    initiation_source: 'restore',
    offers: [],
    attributes: {
      $attConsentStatus: {
        updated_at_ms: Date.now(),
        value: 'notDetermined',
      },
    },
  };

  let postStatus = 0;
  let postJson: unknown = null;
  const maxAttempts = options?.retryOn529 !== false ? 2 : 1;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const res = await fetch(receiptUrl, {
        method: 'POST',
        headers: buildRevenueCatHeaders(tokenConfig),
        body: JSON.stringify(body),
      });
      postStatus = res.status;
      if ((postStatus === 529 || postStatus === 503 || postStatus === 502) && attempt + 1 < maxAttempts) {
        await res.arrayBuffer().catch(() => null);
        await new Promise((r) => setTimeout(r, 650));
        continue;
      }
      if (postStatus < 200 || postStatus >= 300) {
        const errText = await res.text().catch(() => '');
        return {
          success: false,
          uid,
          httpStatus: postStatus,
          status: {
            state: 'ERROR',
            active: false,
            expires: null,
            expiresTimestamp: null,
            reason: `Receipt HTTP ${postStatus}`,
          },
          error:
            postStatus === 429 || postStatus === 529
              ? `RevenueCat quá tải tạm thời (HTTP ${postStatus}). Đợi vài giây rồi thử lại.`
              : `RevenueCat từ chối receipt (HTTP ${postStatus}${errText ? `: ${errText.slice(0, 120)}` : ''}).`,
        };
      }
      postJson = await res.json().catch(() => null);
      break;
    } catch (err) {
      if (attempt + 1 < maxAttempts) {
        await new Promise((r) => setTimeout(r, 500));
        continue;
      }
      return {
        success: false,
        uid,
        status: {
          state: 'UNKNOWN',
          active: false,
          expires: null,
          expiresTimestamp: null,
          reason: err instanceof Error ? err.message : 'Lỗi mạng khi gửi receipt',
        },
        error: 'Không kết nối được tới máy chủ RevenueCat.',
      };
    }
  }

  const directGold = parseGoldFromSubscriberPayload(postJson);
  if (directGold && directGold.state === 'ACTIVE' && directGold.active) {
    return { success: true, uid, httpStatus: postStatus, status: directGold };
  }

  for (let attempt = 0; attempt < 2; attempt++) {
    const verified = await checkStatus(uid, tokenConfig, base);
    if (verified.state === 'ACTIVE' && verified.active) {
      return { success: true, uid, status: verified };
    }
    if (attempt === 0) {
      await new Promise((r) => setTimeout(r, 1200));
    }
  }

  const finalCheck = await checkStatus(uid, tokenConfig, base);
  return {
    success: false,
    uid,
    status: finalCheck,
    error: `Đã gửi receipt (HTTP ${postStatus}) nhưng RevenueCat chưa xác nhận Gold (${finalCheck.reason || finalCheck.state}).`,
  };
}

export async function injectGoldWithPool(
  uid: string,
  pool: PoolTokenEntry[],
  revenueCatBase = 'https://api.revenuecat.com',
  options?: { retentionCheckMs?: number }
): Promise<InjectGoldResult> {
  if (!pool.length) {
    return {
      success: false,
      uid,
      status: { state: 'ERROR', active: false, expires: null, expiresTimestamp: null, reason: 'Empty token pool' },
      error: 'Không có receipt nào khả dụng trong TOKEN_POOL.',
    };
  }

  const retentionMs = options?.retentionCheckMs ?? 1100;
  const rotatedFrom: string[] = [];
  let attempts = 0;
  let lastErrorResult: InjectGoldResult | null = null;
  let firstVolatile: { entry: PoolTokenEntry; result: InjectGoldResult; attemptIndex: number } | null = null;

  for (let i = 0; i < pool.length; i++) {
    const entry = pool[i];
    attempts++;
    const res = await injectGold(uid, entry.config, revenueCatBase);

    if (!res.success || res.status.state !== 'ACTIVE' || !res.status.active) {
      rotatedFrom.push(`${entry.slot}:${res.status.reason || res.error || 'failed'}`);
      lastErrorResult = res;
      continue;
    }

    if (retentionMs <= 0) {
      return {
        ...res,
        tokenSlot: entry.slot,
        tokenName: entry.config.name || entry.slot,
        retained: true,
        poolSize: pool.length,
        attempts,
        rotatedFrom,
      };
    }

    await new Promise((r) => setTimeout(r, retentionMs));
    const recheck = await checkStatus(uid, entry.config, revenueCatBase);
    if (recheck.state === 'ACTIVE' && recheck.active) {
      return {
        ...res,
        status: recheck,
        tokenSlot: entry.slot,
        tokenName: entry.config.name || entry.slot,
        retained: true,
        poolSize: pool.length,
        attempts,
        rotatedFrom,
      };
    }

    rotatedFrom.push(`${entry.slot}:dropped_within_${retentionMs}ms`);
    if (!firstVolatile) {
      firstVolatile = { entry, result: res, attemptIndex: i };
    }
  }

  if (firstVolatile) {
    let finalVolatile = firstVolatile.result;
    if (attempts > firstVolatile.attemptIndex + 1) {
      const refreshed = await injectGold(uid, firstVolatile.entry.config, revenueCatBase);
      if (refreshed.success && refreshed.status.active) {
        finalVolatile = refreshed;
      }
    }
    return {
      ...finalVolatile,
      tokenSlot: firstVolatile.entry.slot,
      tokenName: firstVolatile.entry.config.name || firstVolatile.entry.slot,
      retained: false,
      poolSize: pool.length,
      attempts,
      rotatedFrom,
    };
  }

  const friendlyBusy =
    lastErrorResult?.httpStatus === 529 || lastErrorResult?.httpStatus === 429
      ? lastErrorResult.error
      : `Đã thử toàn bộ ${pool.length} token trong pool nhưng chưa giữ được Gold (${rotatedFrom.join(' | ')}).`;

  return {
    ...(lastErrorResult || {
      success: false,
      uid,
      status: { state: 'ERROR', active: false, expires: null, expiresTimestamp: null, reason: 'All pool tokens failed' },
    }),
    poolSize: pool.length,
    attempts,
    rotatedFrom,
    error: friendlyBusy,
  };
}

export async function burstResyncWithPool(
  uid: string,
  pool: PoolTokenEntry[],
  revenueCatBase = 'https://api.revenuecat.com',
  pulsesOrOptions: number | BurstResyncOptions = 5,
  intervalMs = 1600
): Promise<InjectGoldResult> {
  const opts: BurstResyncOptions =
    typeof pulsesOrOptions === 'object' && pulsesOrOptions !== null
      ? pulsesOrOptions
      : { pulses: pulsesOrOptions, intervalMs };

  const safePulses = Math.min(Math.max(1, Math.floor(opts.pulses ?? 5)), 15);
  const safeInterval = Math.min(Math.max(0, Math.floor(opts.intervalMs ?? 1600)), 4000);
  const maxDurationMs = Math.min(Math.max(1000, Math.floor(opts.maxDurationMs ?? 28000)), 28500);
  const startedAt = Date.now();

  let latest: InjectGoldResult = await injectGoldWithPool(uid, pool, revenueCatBase, { retentionCheckMs: 0 });
  if (!latest.success) {
    return { ...latest, burstPulses: 1 };
  }

  const winningEntry = pool.find((p) => p.slot === latest.tokenSlot) || pool[0];
  let executed = 1;
  let earlyStopReason: string | undefined;

  for (let p = 1; p < safePulses; p++) {
    if (Date.now() - startedAt + safeInterval > maxDurationMs) {
      earlyStopReason = 'MAX_DURATION_REACHED';
      break;
    }
    if (safeInterval > 0) {
      await new Promise((r) => setTimeout(r, safeInterval));
    }
    const pulseRes = await injectGold(uid, winningEntry.config, revenueCatBase, { retryOn529: false });
    executed++;

    if (pulseRes.httpStatus === 429 || pulseRes.httpStatus === 529) {
      earlyStopReason = `UPSTREAM_HTTP_${pulseRes.httpStatus}`;
      latest = { ...latest, httpStatus: pulseRes.httpStatus, earlyStopReason };
      break;
    }

    if (pulseRes.success) {
      latest = {
        ...latest,
        ...pulseRes,
        tokenSlot: latest.tokenSlot,
        tokenName: latest.tokenName,
        poolSize: pool.length,
      };
    } else if (pool.length > 1) {
      const rotated = await injectGoldWithPool(uid, pool, revenueCatBase, { retentionCheckMs: 0 });
      if (rotated.httpStatus === 429 || rotated.httpStatus === 529) {
        earlyStopReason = `UPSTREAM_HTTP_${rotated.httpStatus}`;
        latest = { ...latest, httpStatus: rotated.httpStatus, earlyStopReason };
        break;
      }
      if (rotated.success) latest = rotated;
    }
  }

  return {
    ...latest,
    burstPulses: executed,
    earlyStopReason,
  };
}
