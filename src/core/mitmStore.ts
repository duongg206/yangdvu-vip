import type { EnvConfig } from './types.js';

export interface MitmPublicConfig {
  mitmPublicIp: string;
  caCertPem: string;
  updatedAt: string;
}

const MITM_KV_KEY = 'mitm:config:v1';

export function isValidIpv4(ip: string): boolean {
  const trimmed = ip.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 4) return false;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return false;
    const n = Number(part);
    if (!Number.isInteger(n) || n < 0 || n > 255) return false;
    if (part.length > 1 && part.startsWith('0')) return false;
  }
  return trimmed !== '0.0.0.0' && trimmed !== '255.255.255.255';
}

export function extractCertDerBase64(pem: string): string | null {
  const match = pem.match(/-----BEGIN CERTIFICATE-----\s*([\s\S]+?)\s*-----END CERTIFICATE-----/);
  if (!match) return null;
  const b64 = match[1].replace(/\s+/g, '');
  if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64) || b64.length < 200) {
    return null;
  }
  try {
    const raw = atob(b64);
    if (raw.length < 150 || raw.charCodeAt(0) !== 0x30) {
      return null;
    }
    return b64;
  } catch {
    return null;
  }
}

export async function getCertSha256Hex(pem: string): Promise<string | null> {
  const b64 = extractCertDerBase64(pem);
  if (!b64) return null;
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join(':')
    .toUpperCase();
}

export function normalizeMitmConfig(raw: unknown, env?: EnvConfig): MitmPublicConfig {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const envIp = typeof env?.MITM_PUBLIC_IP === 'string' ? env.MITM_PUBLIC_IP.trim() : '';
  const envPem = typeof env?.MITM_CA_CERT_PEM === 'string' ? env.MITM_CA_CERT_PEM.trim() : '';
  const storedIp = typeof obj.mitmPublicIp === 'string' ? obj.mitmPublicIp.trim() : '';
  const storedPem = typeof obj.caCertPem === 'string' ? obj.caCertPem.trim() : '';
  const mitmPublicIp = isValidIpv4(storedIp) ? storedIp : isValidIpv4(envIp) ? envIp : '';
  const caCertPem = extractCertDerBase64(storedPem) ? storedPem : extractCertDerBase64(envPem) ? envPem : '';
  return {
    mitmPublicIp,
    caCertPem,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : '',
  };
}

export async function loadKvMitmConfig(env: EnvConfig): Promise<MitmPublicConfig> {
  if (!env.AI_CACHE || typeof env.AI_CACHE.get !== 'function') {
    return normalizeMitmConfig(null, env);
  }
  try {
    const raw = await env.AI_CACHE.get(MITM_KV_KEY, 'json');
    return normalizeMitmConfig(raw, env);
  } catch {
    return normalizeMitmConfig(null, env);
  }
}

export async function saveKvMitmConfig(env: EnvConfig, cfg: MitmPublicConfig): Promise<void> {
  if (!env.AI_CACHE || typeof env.AI_CACHE.put !== 'function') {
    throw new Error('KV AI_CACHE chưa sẵn sàng.');
  }
  await env.AI_CACHE.put(MITM_KV_KEY, JSON.stringify(cfg));
}
