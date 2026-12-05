import type { EnvConfig } from './types.js';

export const AI_KEYS_KV_KEY = 'config:ai-keys';

export interface StoredAiKeys {
  gemini: string[];
  openai: string[];
  geminiModel?: string;
  openaiModel?: string;
  updatedAt?: string;
}

export interface MaskedKeyEntry {
  id: string;
  masked: string;
  source: 'web';
}

export interface MaskedKeySummary {
  gemini: MaskedKeyEntry[];
  openai: MaskedKeyEntry[];
  envGeminiCount: number;
  envOpenaiCount: number;
  geminiModel: string;
  openaiModel: string;
  updatedAt: string | null;
}

const encoder = new TextEncoder();

export function emptyStoredAiKeys(): StoredAiKeys {
  return { gemini: [], openai: [] };
}

export function normalizeStoredAiKeys(raw: unknown): StoredAiKeys {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return emptyStoredAiKeys();
  }
  const obj = raw as Record<string, unknown>;
  const cleanList = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    const seen = new Set<string>();
    const out: string[] = [];
    for (const item of val) {
      if (typeof item !== 'string') continue;
      const k = item.trim();
      if (k.length >= 16 && !seen.has(k)) {
        seen.add(k);
        out.push(k);
      }
    }
    return out;
  };
  return {
    gemini: cleanList(obj.gemini),
    openai: cleanList(obj.openai),
    geminiModel: typeof obj.geminiModel === 'string' && obj.geminiModel.trim() ? obj.geminiModel.trim() : undefined,
    openaiModel: typeof obj.openaiModel === 'string' && obj.openaiModel.trim() ? obj.openaiModel.trim() : undefined,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : undefined,
  };
}

export function parseBulkKeys(raw: string): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  const parts = raw
    .split(/[\r\n,;\s]+/)
    .map((s) => s.trim().replace(/^["']+|["']+$/g, ''))
    .filter((s) => s.length >= 16 && !s.startsWith('...'));
  return Array.from(new Set(parts));
}

export function maskApiKey(key: string): string {
  const clean = key.trim();
  if (clean.length <= 10) return '******';
  return `${clean.slice(0, 6)}...${clean.slice(-4)}`;
}

export async function computeKeyId(key: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(key.trim()));
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < 6; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function addKeysToStore(
  current: StoredAiKeys,
  opts: {
    provider: 'gemini' | 'openai';
    rawKeys?: string;
    geminiModel?: string;
    openaiModel?: string;
  },
): { next: StoredAiKeys; added: number; skippedDuplicates: number } {
  const incoming = opts.rawKeys ? parseBulkKeys(opts.rawKeys) : [];
  const nextList = [...current[opts.provider]];
  const existing = new Set(nextList);
  let added = 0;
  let skippedDuplicates = 0;
  for (const k of incoming) {
    if (existing.has(k)) {
      skippedDuplicates++;
    } else {
      existing.add(k);
      nextList.push(k);
      added++;
    }
  }
  const next: StoredAiKeys = {
    ...current,
    [opts.provider]: nextList,
    updatedAt: new Date().toISOString(),
  };
  if (typeof opts.geminiModel === 'string') {
    next.geminiModel = opts.geminiModel.trim() || undefined;
  }
  if (typeof opts.openaiModel === 'string') {
    next.openaiModel = opts.openaiModel.trim() || undefined;
  }
  return { next, added, skippedDuplicates };
}

export async function removeKeysFromStore(
  current: StoredAiKeys,
  opts: { provider: 'gemini' | 'openai'; id?: string; clearAll?: boolean },
): Promise<{ next: StoredAiKeys; removed: number }> {
  const list = current[opts.provider];
  if (opts.clearAll) {
    return {
      next: { ...current, [opts.provider]: [], updatedAt: new Date().toISOString() },
      removed: list.length,
    };
  }
  const targetId = (opts.id || '').trim().toLowerCase();
  if (!targetId) {
    return { next: current, removed: 0 };
  }
  const kept: string[] = [];
  let removed = 0;
  for (const k of list) {
    const id = await computeKeyId(k);
    if (id === targetId) {
      removed++;
    } else {
      kept.push(k);
    }
  }
  return {
    next: removed > 0 ? { ...current, [opts.provider]: kept, updatedAt: new Date().toISOString() } : current,
    removed,
  };
}

export function collectProviderKeys(
  env: EnvConfig,
  prefix: 'GEMINI_API_KEY' | 'OPENAI_API_KEY',
  webKeys: string[] = [],
): string[] {
  const seen = new Set<string>();
  const add = (val: unknown) => {
    if (typeof val !== 'string' || !val.trim()) return;
    for (const k of parseBulkKeys(val)) {
      if (!seen.has(k)) seen.add(k);
    }
  };
  for (const wk of webKeys) {
    const clean = wk.trim();
    if (clean.length >= 16 && !seen.has(clean)) seen.add(clean);
  }
  add(env[prefix]);
  add(env[`${prefix}S`]);
  for (let i = 1; i <= 10; i++) {
    add(env[`${prefix}_${i}`]);
  }
  return Array.from(seen);
}

export async function formatMaskedKeyList(stored: StoredAiKeys, env: EnvConfig): Promise<MaskedKeySummary> {
  const mapEntries = async (keys: string[]): Promise<MaskedKeyEntry[]> =>
    Promise.all(
      keys.map(async (k) => ({
        id: await computeKeyId(k),
        masked: maskApiKey(k),
        source: 'web' as const,
      })),
    );

  const [gemini, openai] = await Promise.all([mapEntries(stored.gemini), mapEntries(stored.openai)]);
  return {
    gemini,
    openai,
    envGeminiCount: collectProviderKeys(env, 'GEMINI_API_KEY').length,
    envOpenaiCount: collectProviderKeys(env, 'OPENAI_API_KEY').length,
    geminiModel: stored.geminiModel || (typeof env.GEMINI_IMAGE_MODEL === 'string' && env.GEMINI_IMAGE_MODEL.trim()) || 'gemini-2.5-flash-image',
    openaiModel: stored.openaiModel || (typeof env.OPENAI_IMAGE_MODEL === 'string' && env.OPENAI_IMAGE_MODEL.trim()) || 'gpt-image-1',
    updatedAt: stored.updatedAt || null,
  };
}

export async function loadKvAiKeys(env: EnvConfig): Promise<StoredAiKeys> {
  if (!env.AI_CACHE || typeof env.AI_CACHE.get !== 'function') {
    return emptyStoredAiKeys();
  }
  try {
    const raw = await env.AI_CACHE.get(AI_KEYS_KV_KEY, 'json');
    return normalizeStoredAiKeys(raw);
  } catch {
    return emptyStoredAiKeys();
  }
}

export async function saveKvAiKeys(env: EnvConfig, data: StoredAiKeys): Promise<void> {
  if (!env.AI_CACHE || typeof env.AI_CACHE.put !== 'function') {
    throw new Error('Cloudflare KV AI_CACHE chưa được cấu hình.');
  }
  await env.AI_CACHE.put(AI_KEYS_KV_KEY, JSON.stringify(data));
}

export async function processAiKeyRequest(opts: {
  method: string;
  body?: Record<string, unknown>;
  env: EnvConfig;
  storage: 'kv' | 'local-file';
  loadKeys: () => Promise<StoredAiKeys>;
  saveKeys: (data: StoredAiKeys) => Promise<void>;
}): Promise<{ status: number; payload: Record<string, unknown>; nextStored: StoredAiKeys }> {
  const current = await opts.loadKeys();
  if (opts.method === 'GET') {
    return {
      status: 200,
      payload: {
        success: true,
        storage: opts.storage,
        keys: await formatMaskedKeyList(current, opts.env),
      },
      nextStored: current,
    };
  }

  const body = opts.body || {};
  const providerRaw = typeof body.provider === 'string' ? body.provider.trim().toLowerCase() : '';
  const provider: 'gemini' | 'openai' | null =
    providerRaw === 'gemini' || providerRaw === 'openai' ? providerRaw : null;

  if (opts.method === 'POST') {
    const rawKeys = typeof body.keys === 'string' ? body.keys : '';
    const hasModels = typeof body.geminiModel === 'string' || typeof body.openaiModel === 'string';
    if (!provider && !hasModels) {
      return {
        status: 400,
        payload: { success: false, error: 'Provider phải là gemini hoặc openai.' },
        nextStored: current,
      };
    }
    const targetProvider: 'gemini' | 'openai' = provider || 'gemini';
    const { next, added, skippedDuplicates } = addKeysToStore(current, {
      provider: targetProvider,
      rawKeys,
      geminiModel: typeof body.geminiModel === 'string' ? body.geminiModel : undefined,
      openaiModel: typeof body.openaiModel === 'string' ? body.openaiModel : undefined,
    });
    if (rawKeys.trim() && added === 0 && skippedDuplicates === 0) {
      return {
        status: 400,
        payload: { success: false, error: 'Không có API key hợp lệ (tối thiểu 16 ký tự).' },
        nextStored: current,
      };
    }
    await opts.saveKeys(next);
    return {
      status: 200,
      payload: {
        success: true,
        storage: opts.storage,
        added,
        skippedDuplicates,
        keys: await formatMaskedKeyList(next, opts.env),
      },
      nextStored: next,
    };
  }

  if (opts.method === 'DELETE') {
    if (!provider) {
      return {
        status: 400,
        payload: { success: false, error: 'Provider phải là gemini hoặc openai.' },
        nextStored: current,
      };
    }
    const id = typeof body.id === 'string' ? body.id : undefined;
    const clearAll = Boolean(body.clearAll);
    const { next, removed } = await removeKeysFromStore(current, { provider, id, clearAll });
    if (removed > 0) {
      await opts.saveKeys(next);
    }
    return {
      status: 200,
      payload: {
        success: true,
        storage: opts.storage,
        removed,
        keys: await formatMaskedKeyList(next, opts.env),
      },
      nextStored: next,
    };
  }

  return {
    status: 405,
    payload: { success: false, error: 'Method không được hỗ trợ.' },
    nextStored: current,
  };
}
