import { resolveAiPrompt } from './aiPrompts.js';
import type { EnvConfig } from './types.js';

export type AiProviderPreference = 'auto' | 'gemini' | 'openai' | 'workers-ai';

export interface AiAttemptLog {
  provider: 'gemini' | 'openai' | 'workers-ai';
  slot: string;
  model: string;
  ok: boolean;
  status?: number;
  detail?: string;
}

export interface AiEditInput {
  imageBytes: Uint8Array;
  mimeType: string;
  filterId?: string;
  prompt?: string;
  preferredProvider?: AiProviderPreference;
}

export interface AiEditResult {
  imageBytes: Uint8Array;
  mimeType: string;
  provider: 'gemini' | 'openai' | 'workers-ai';
  model: string;
  canonicalFilterId: string;
  promptUsed: string;
  attempts: AiAttemptLog[];
}

export interface AiStatusSummary {
  geminiKeyCount: number;
  openaiKeyCount: number;
  geminiModel: string;
  openaiModel: string;
  workersAiAvailable: boolean;
  workersAiModel: string;
  kvAvailable: boolean;
  anyProviderReady: boolean;
}

const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash-image';
const FALLBACK_GEMINI_MODEL = 'gemini-2.0-flash-exp-image-generation';
const DEFAULT_OPENAI_MODEL = 'gpt-image-1';
const WORKERS_AI_PRIMARY_MODEL = '@cf/black-forest-labs/flux-2-klein-4b';
const WORKERS_AI_FALLBACK_MODEL = '@cf/black-forest-labs/flux-2-klein-9b';
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

function parseKeyList(raw: unknown): string[] {
  if (typeof raw !== 'string' || !raw.trim()) return [];
  return raw
    .split(/[\r\n,;\s]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12 && !s.startsWith('...'));
}

export function collectGeminiKeys(env: EnvConfig): string[] {
  const seen = new Set<string>();
  const add = (val: unknown) => {
    for (const key of parseKeyList(val)) {
      if (!seen.has(key)) seen.add(key);
    }
  };
  add(env.GEMINI_API_KEY);
  add(env.GEMINI_API_KEYS);
  for (let i = 1; i <= 10; i++) {
    add(env[`GEMINI_API_KEY_${i}`]);
  }
  return Array.from(seen);
}

export function collectOpenAiKeys(env: EnvConfig): string[] {
  const seen = new Set<string>();
  const add = (val: unknown) => {
    for (const key of parseKeyList(val)) {
      if (!seen.has(key)) seen.add(key);
    }
  };
  add(env.OPENAI_API_KEY);
  add(env.OPENAI_API_KEYS);
  for (let i = 1; i <= 10; i++) {
    add(env[`OPENAI_API_KEY_${i}`]);
  }
  return Array.from(seen);
}

export function getAiStatusSummary(env: EnvConfig): AiStatusSummary {
  const geminiKeys = collectGeminiKeys(env);
  const openaiKeys = collectOpenAiKeys(env);
  const workersAiAvailable = Boolean(env.AI && typeof env.AI.run === 'function');
  const kvAvailable = Boolean(env.AI_CACHE && typeof env.AI_CACHE.put === 'function');
  const customWorkersModel = typeof env.WORKERS_AI_MODEL === 'string' && env.WORKERS_AI_MODEL.trim()
    ? env.WORKERS_AI_MODEL.trim()
    : WORKERS_AI_PRIMARY_MODEL;
  return {
    geminiKeyCount: geminiKeys.length,
    openaiKeyCount: openaiKeys.length,
    geminiModel: (env.GEMINI_IMAGE_MODEL || '').trim() || DEFAULT_GEMINI_MODEL,
    openaiModel: (env.OPENAI_IMAGE_MODEL || '').trim() || DEFAULT_OPENAI_MODEL,
    workersAiAvailable,
    workersAiModel: customWorkersModel,
    kvAvailable,
    anyProviderReady: geminiKeys.length > 0 || openaiKeys.length > 0 || workersAiAvailable,
  };
}

function sanitizeErrorMessage(raw: string): string {
  return raw
    .replace(/AIza[0-9A-Za-z_-]{20,}/g, '[REDACTED_GEMINI_KEY]')
    .replace(/sk-(?:proj-|svcacct-)?[0-9A-Za-z_-]{16,}/g, '[REDACTED_OPENAI_KEY]')
    .replace(/Bearer\s+[0-9A-Za-z._-]+/gi, 'Bearer [REDACTED]')
    .slice(0, 260);
}

export function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/^data:[^;]+;base64,/, '').replace(/\s+/g, '');
  const binary = atob(clean);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

export function detectImageMimeType(bytes: Uint8Array, fallback = 'image/png'): string {
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return 'image/png';
  }
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return 'image/webp';
  }
  if (bytes.length >= 4 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return 'image/gif';
  }
  return fallback;
}

function isSupportedImageBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 32 || bytes.length > MAX_IMAGE_BYTES) return false;
  const detected = detectImageMimeType(bytes, '');
  return detected !== '';
}

function isPrivateOrDisallowedHost(hostname: string): boolean {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    return true;
  }
  if (host === '::1' || host.startsWith('fc') || host.startsWith('fd') || host.startsWith('fe80')) {
    return true;
  }
  const ipv4Match = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const a = Number(ipv4Match[1]);
    const b = Number(ipv4Match[2]);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
}

async function fetchExternalImageSafely(rawUrl: string): Promise<{ bytes: Uint8Array; mimeType: string }> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('URL ảnh không hợp lệ.');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('Chỉ cho phép tải ảnh nguồn qua HTTPS.');
  }
  if (isPrivateOrDisallowedHost(parsed.hostname)) {
    throw new Error('Từ chối URL nội bộ hoặc IP riêng.');
  }

  const res = await fetch(parsed.toString(), {
    method: 'GET',
    redirect: 'follow',
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    throw new Error(`Không tải được ảnh nguồn (HTTP ${res.status}).`);
  }
  const contentLength = Number(res.headers.get('content-length') || '0');
  if (contentLength > MAX_IMAGE_BYTES) {
    throw new Error('Ảnh nguồn vượt quá giới hạn 10 MB.');
  }
  const buf = new Uint8Array(await res.arrayBuffer());
  if (!isSupportedImageBytes(buf)) {
    throw new Error('Dữ liệu URL không phải ảnh PNG/JPEG/WebP hợp lệ.');
  }
  const mimeType = detectImageMimeType(buf, 'image/jpeg');
  return { bytes: buf, mimeType };
}

function firstString(obj: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const v = obj[key];
    if (typeof v === 'string' && v.trim()) return v.trim();
  }
  return '';
}

function parseDataUrlImage(raw: string): { bytes: Uint8Array; mimeType: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return null;

  let mimeHint = 'image/jpeg';
  const match = trimmed.match(/^data:(image\/[a-z0-9.+-]+);base64,/i);
  if (match) {
    mimeHint = match[1].toLowerCase();
  }
  const bytes = base64ToBytes(trimmed);
  if (!isSupportedImageBytes(bytes)) {
    return null;
  }
  return { bytes, mimeType: detectImageMimeType(bytes, mimeHint) };
}

export async function parseFilterRequest(req: Request): Promise<AiEditInput> {
  const contentType = (req.headers.get('content-type') || '').toLowerCase();

  if (contentType.includes('multipart/form-data')) {
    const form = await req.formData();
    const filterId = String(form.get('filterId') || form.get('filter_id') || form.get('filter') || '').trim();
    const prompt = String(form.get('prompt') || form.get('customPrompt') || '').trim();
    const pref = String(form.get('provider') || 'auto').trim() as AiProviderPreference;
    const fileEntry = form.get('image') || form.get('photo') || form.get('file');

    if (fileEntry && typeof fileEntry !== 'string') {
      const buf = new Uint8Array(await fileEntry.arrayBuffer());
      if (!isSupportedImageBytes(buf)) {
        throw new Error('File ảnh upload không hợp lệ hoặc vượt quá 10 MB.');
      }
      const mimeType = detectImageMimeType(buf, fileEntry.type || 'image/jpeg');
      return { imageBytes: buf, mimeType, filterId, prompt, preferredProvider: pref };
    }
    if (typeof fileEntry === 'string') {
      const parsed = parseDataUrlImage(fileEntry);
      if (parsed) {
        return { imageBytes: parsed.bytes, mimeType: parsed.mimeType, filterId, prompt, preferredProvider: pref };
      }
      if (/^https?:\/\//i.test(fileEntry)) {
        const fetched = await fetchExternalImageSafely(fileEntry);
        return { imageBytes: fetched.bytes, mimeType: fetched.mimeType, filterId, prompt, preferredProvider: pref };
      }
    }
    throw new Error('Thiếu dữ liệu ảnh trong multipart form.');
  }

  let bodyObj: Record<string, unknown>;
  try {
    bodyObj = (await req.json()) as Record<string, unknown>;
  } catch {
    throw new Error('Payload JSON không hợp lệ.');
  }

  const payload =
    bodyObj.data && typeof bodyObj.data === 'object' && !Array.isArray(bodyObj.data)
      ? (bodyObj.data as Record<string, unknown>)
      : bodyObj;

  const filterId = firstString(payload, [
    'filterId',
    'filter_id',
    'filter',
    'filterName',
    'filter_name',
    'stickerId',
    'sticker_id',
    'style',
  ]);
  const prompt = firstString(payload, ['prompt', 'customPrompt', 'custom_prompt', 'instruction']);
  const prefRaw = firstString(payload, ['provider', 'preferredProvider']).toLowerCase();
  const preferredProvider: AiProviderPreference =
    prefRaw === 'gemini' || prefRaw === 'openai' || prefRaw === 'workers-ai' ? prefRaw : 'auto';

  const base64Candidate = firstString(payload, [
    'image',
    'imageBase64',
    'image_base64',
    'imageData',
    'image_data',
    'inputImage',
    'input_image',
    'photo',
    'photoBase64',
    'photo_base64',
    'base64',
  ]);
  if (base64Candidate) {
    if (/^https?:\/\//i.test(base64Candidate)) {
      const fetched = await fetchExternalImageSafely(base64Candidate);
      return { imageBytes: fetched.bytes, mimeType: fetched.mimeType, filterId, prompt, preferredProvider };
    }
    const parsed = parseDataUrlImage(base64Candidate);
    if (!parsed) {
      throw new Error('Ảnh base64 không hợp lệ hoặc không đúng định dạng PNG/JPEG/WebP.');
    }
    return { imageBytes: parsed.bytes, mimeType: parsed.mimeType, filterId, prompt, preferredProvider };
  }

  const urlCandidate = firstString(payload, [
    'imageUrl',
    'image_url',
    'inputImageUrl',
    'input_image_url',
    'url',
    'photoUrl',
    'photo_url',
    'mediaUrl',
    'media_url',
  ]);
  if (urlCandidate) {
    const fetched = await fetchExternalImageSafely(urlCandidate);
    return { imageBytes: fetched.bytes, mimeType: fetched.mimeType, filterId, prompt, preferredProvider };
  }

  throw new Error('Thiếu ảnh đầu vào (hỗ trợ image/imageBase64/imageUrl hoặc multipart file).');
}

async function tryGeminiOnce(
  apiKey: string,
  model: string,
  imageB64: string,
  mimeType: string,
  prompt: string,
): Promise<{ ok: true; bytes: Uint8Array; mimeType: string } | { ok: false; status: number; detail: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            { inlineData: { mimeType, data: imageB64 } },
          ],
        },
      ],
      generationConfig: {
        responseModalities: ['IMAGE', 'TEXT'],
      },
    }),
    signal: AbortSignal.timeout(45000),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    return { ok: false, status: res.status, detail: sanitizeErrorMessage(txt || `HTTP ${res.status}`) };
  }

  const json = (await res.json()) as {
    candidates?: Array<{
      content?: {
        parts?: Array<{
          inlineData?: { mimeType?: string; data?: string };
          inline_data?: { mime_type?: string; data?: string };
        }>;
      };
    }>;
  };

  const parts = json.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    const inline = part.inlineData || part.inline_data;
    const b64 = inline?.data;
    if (b64) {
      const bytes = base64ToBytes(b64);
      if (isSupportedImageBytes(bytes)) {
        const fallbackMime =
          (part.inlineData?.mimeType || part.inline_data?.mime_type || 'image/png');
        return { ok: true, bytes, mimeType: detectImageMimeType(bytes, fallbackMime) };
      }
    }
  }

  return { ok: false, status: 502, detail: 'Gemini không trả về dữ liệu ảnh.' };
}

async function tryOpenAiOnce(
  apiKey: string,
  model: string,
  imageBytes: Uint8Array,
  mimeType: string,
  prompt: string,
): Promise<{ ok: true; bytes: Uint8Array; mimeType: string } | { ok: false; status: number; detail: string }> {
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const copy = new Uint8Array(imageBytes.byteLength);
  copy.set(imageBytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const form = new FormData();
  form.append('model', model);
  form.append('prompt', prompt.slice(0, 32000));
  form.append('image', blob, `input.${ext}`);

  const res = await fetch('https://api.openai.com/v1/images/edits', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: form,
    signal: AbortSignal.timeout(55000),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    return { ok: false, status: res.status, detail: sanitizeErrorMessage(txt || `HTTP ${res.status}`) };
  }

  const json = (await res.json()) as {
    data?: Array<{ b64_json?: string; url?: string }>;
  };
  const first = json.data?.[0];
  if (first?.b64_json) {
    const outBytes = base64ToBytes(first.b64_json);
    if (isSupportedImageBytes(outBytes)) {
      return { ok: true, bytes: outBytes, mimeType: detectImageMimeType(outBytes, 'image/png') };
    }
  }
  if (first?.url && /^https:\/\//i.test(first.url)) {
    const dl = await fetchExternalImageSafely(first.url);
    return { ok: true, bytes: dl.bytes, mimeType: dl.mimeType };
  }
  return { ok: false, status: 502, detail: 'OpenAI không trả về dữ liệu ảnh.' };
}

async function decodeWorkersAiOutput(raw: unknown): Promise<{ bytes: Uint8Array; mimeType: string } | null> {
  if (!raw) return null;
  if (raw instanceof Uint8Array) {
    return isSupportedImageBytes(raw) ? { bytes: raw, mimeType: detectImageMimeType(raw, 'image/png') } : null;
  }
  if (raw instanceof ArrayBuffer) {
    const bytes = new Uint8Array(raw);
    return isSupportedImageBytes(bytes) ? { bytes, mimeType: detectImageMimeType(bytes, 'image/png') } : null;
  }
  if (typeof ReadableStream !== 'undefined' && raw instanceof ReadableStream) {
    const ab = await new Response(raw).arrayBuffer();
    const bytes = new Uint8Array(ab);
    return isSupportedImageBytes(bytes) ? { bytes, mimeType: detectImageMimeType(bytes, 'image/png') } : null;
  }
  if (typeof raw === 'object') {
    const obj = raw as { image?: unknown; result?: { image?: unknown } };
    const b64 =
      typeof obj.image === 'string'
        ? obj.image
        : typeof obj.result?.image === 'string'
          ? obj.result.image
          : '';
    if (b64) {
      const bytes = base64ToBytes(b64);
      return isSupportedImageBytes(bytes) ? { bytes, mimeType: detectImageMimeType(bytes, 'image/png') } : null;
    }
    if (typeof (raw as { getReader?: unknown }).getReader === 'function') {
      const ab = await new Response(raw as ReadableStream).arrayBuffer();
      const bytes = new Uint8Array(ab);
      return isSupportedImageBytes(bytes) ? { bytes, mimeType: detectImageMimeType(bytes, 'image/png') } : null;
    }
  }
  return null;
}

function buildFluxMultipartPayload(
  imageBytes: Uint8Array,
  mimeType: string,
  prompt: string,
): { body: ReadableStream<Uint8Array> | null; contentType: string } {
  const ext = mimeType === 'image/png' ? 'png' : mimeType === 'image/webp' ? 'webp' : 'jpg';
  const copy = new Uint8Array(imageBytes.byteLength);
  copy.set(imageBytes);
  const blob = new Blob([copy.buffer], { type: mimeType });
  const form = new FormData();
  form.append('prompt', prompt.slice(0, 1500));
  form.append('width', '768');
  form.append('height', '768');
  form.append('input_image_0', blob, `input.${ext}`);
  const formResp = new Response(form);
  return {
    body: formResp.body,
    contentType: formResp.headers.get('content-type') || 'multipart/form-data',
  };
}

async function tryWorkersAiModelOnce(
  env: EnvConfig,
  model: string,
  imageBytes: Uint8Array,
  mimeType: string,
  prompt: string,
): Promise<{ ok: true; bytes: Uint8Array; mimeType: string } | { ok: false; detail: string }> {
  if (!env.AI || typeof env.AI.run !== 'function') {
    return { ok: false, detail: 'Cloudflare Workers AI binding chưa được cấu hình.' };
  }
  try {
    const mp = buildFluxMultipartPayload(imageBytes, mimeType, prompt);
    const out = await env.AI.run(model, {
      multipart: {
        body: mp.body,
        contentType: mp.contentType,
      },
    });
    const decoded = await decodeWorkersAiOutput(out);
    if (decoded) {
      return { ok: true, bytes: decoded.bytes, mimeType: decoded.mimeType };
    }
    return { ok: false, detail: `Workers AI (${model}) không trả về ảnh hợp lệ.` };
  } catch (err) {
    return { ok: false, detail: sanitizeErrorMessage(err instanceof Error ? err.message : String(err)) };
  }
}

export async function runAiImageEdit(env: EnvConfig, input: AiEditInput): Promise<AiEditResult> {
  const { canonicalFilterId, prompt } = resolveAiPrompt({
    filterId: input.filterId,
    prompt: input.prompt,
  });
  const pref: AiProviderPreference = input.preferredProvider || 'auto';
  const attempts: AiAttemptLog[] = [];
  const imageB64 = bytesToBase64(input.imageBytes);

  const geminiKeys = collectGeminiKeys(env);
  const openaiKeys = collectOpenAiKeys(env);
  const primaryGeminiModel = (env.GEMINI_IMAGE_MODEL || '').trim() || DEFAULT_GEMINI_MODEL;
  const openaiModel = (env.OPENAI_IMAGE_MODEL || '').trim() || DEFAULT_OPENAI_MODEL;

  const tryGeminiChain = pref === 'auto' || pref === 'gemini';
  const tryOpenAiChain = pref === 'auto' || pref === 'openai';
  const tryWorkersChain = pref === 'auto' || pref === 'workers-ai';

  if (tryGeminiChain) {
    for (let i = 0; i < geminiKeys.length; i++) {
      const key = geminiKeys[i];
      const slot = `gemini-key-${i + 1}`;
      try {
        let res = await tryGeminiOnce(key, primaryGeminiModel, imageB64, input.mimeType, prompt);
        let usedModel = primaryGeminiModel;
        if (!res.ok && res.status === 404 && primaryGeminiModel !== FALLBACK_GEMINI_MODEL) {
          attempts.push({ provider: 'gemini', slot, model: primaryGeminiModel, ok: false, status: res.status, detail: res.detail });
          res = await tryGeminiOnce(key, FALLBACK_GEMINI_MODEL, imageB64, input.mimeType, prompt);
          usedModel = FALLBACK_GEMINI_MODEL;
        }
        if (res.ok) {
          attempts.push({ provider: 'gemini', slot, model: usedModel, ok: true, status: 200 });
          return {
            imageBytes: res.bytes,
            mimeType: res.mimeType,
            provider: 'gemini',
            model: usedModel,
            canonicalFilterId,
            promptUsed: prompt,
            attempts,
          };
        }
        attempts.push({ provider: 'gemini', slot, model: usedModel, ok: false, status: res.status, detail: res.detail });
      } catch (err) {
        attempts.push({
          provider: 'gemini',
          slot,
          model: primaryGeminiModel,
          ok: false,
          detail: sanitizeErrorMessage(err instanceof Error ? err.message : String(err)),
        });
      }
    }
  }

  if (tryOpenAiChain) {
    for (let i = 0; i < openaiKeys.length; i++) {
      const key = openaiKeys[i];
      const slot = `openai-key-${i + 1}`;
      try {
        const res = await tryOpenAiOnce(key, openaiModel, input.imageBytes, input.mimeType, prompt);
        if (res.ok) {
          attempts.push({ provider: 'openai', slot, model: openaiModel, ok: true, status: 200 });
          return {
            imageBytes: res.bytes,
            mimeType: res.mimeType,
            provider: 'openai',
            model: openaiModel,
            canonicalFilterId,
            promptUsed: prompt,
            attempts,
          };
        }
        attempts.push({ provider: 'openai', slot, model: openaiModel, ok: false, status: res.status, detail: res.detail });
      } catch (err) {
        attempts.push({
          provider: 'openai',
          slot,
          model: openaiModel,
          ok: false,
          detail: sanitizeErrorMessage(err instanceof Error ? err.message : String(err)),
        });
      }
    }
  }

  if (tryWorkersChain) {
    const primaryWorkersModel =
      typeof env.WORKERS_AI_MODEL === 'string' && env.WORKERS_AI_MODEL.trim()
        ? env.WORKERS_AI_MODEL.trim()
        : WORKERS_AI_PRIMARY_MODEL;
    const workersModels =
      primaryWorkersModel === WORKERS_AI_FALLBACK_MODEL
        ? [primaryWorkersModel]
        : [primaryWorkersModel, WORKERS_AI_FALLBACK_MODEL];

    for (const modelName of workersModels) {
      const res = await tryWorkersAiModelOnce(env, modelName, input.imageBytes, input.mimeType, prompt);
      if (res.ok) {
        attempts.push({ provider: 'workers-ai', slot: 'cf-binding', model: modelName, ok: true, status: 200 });
        return {
          imageBytes: res.bytes,
          mimeType: res.mimeType,
          provider: 'workers-ai',
          model: modelName,
          canonicalFilterId,
          promptUsed: prompt,
          attempts,
        };
      }
      attempts.push({
        provider: 'workers-ai',
        slot: 'cf-binding',
        model: modelName,
        ok: false,
        detail: res.detail,
      });
    }
  }

  const summary = attempts.map((a) => `${a.provider}/${a.slot}:${a.detail || a.status || 'fail'}`).join('; ');
  throw new Error(
    summary
      ? `Tất cả AI provider đều thất bại: ${summary}`
      : 'Chưa có AI provider nào khả dụng (hãy cấu hình GEMINI_API_KEYS, OPENAI_API_KEYS hoặc deploy trên Cloudflare Workers AI).',
  );
}

export function buildLocketFilterResponse(
  outputUrl: string,
  meta: {
    provider: AiEditResult['provider'];
    model: string;
    canonicalFilterId: string;
    attempts: AiAttemptLog[];
    storage: 'kv' | 'memory' | 'data-uri';
  },
): Record<string, unknown> {
  return {
    ok: true,
    provider: meta.provider,
    model: meta.model,
    filterId: meta.canonicalFilterId,
    storage: meta.storage,
    attempts: meta.attempts,
    result: {
      outputUrl,
      output_url: outputUrl,
      url: outputUrl,
      imageUrl: outputUrl,
      image_url: outputUrl,
      status: 200,
      provider: meta.provider,
      model: meta.model,
      data: {
        outputUrl,
        output_url: outputUrl,
        url: outputUrl,
        imageUrl: outputUrl,
        image_url: outputUrl,
      },
    },
  };
}
