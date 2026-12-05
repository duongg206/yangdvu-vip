import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { EnvConfig, LocketSeedAccount } from './types.js';

export const APP_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

const PLACEHOLDER_ACCOUNTS = new Set([
  'adminlocket@gmail.com|admin123',
  'admin@gmail.com|admin123@',
]);

function parseEnvContent(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key) {
      result[key] = val;
    }
  }
  return result;
}

export function loadEnvConfig(customEnvFile?: string): EnvConfig {
  const env: EnvConfig = {};
  const candidateFiles = customEnvFile
    ? [path.resolve(customEnvFile)]
    : [
        path.resolve(APP_ROOT, '.env'),
        path.resolve(APP_ROOT, '.dev.vars'),
      ];

  const seenPaths = new Set<string>();
  for (const filePath of candidateFiles) {
    if (seenPaths.has(filePath)) continue;
    seenPaths.add(filePath);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = parseEnvContent(content);
      for (const [k, v] of Object.entries(parsed)) {
        if (!(k in env)) {
          env[k] = v;
        }
      }
    }
  }

  if (!env.LOCKET_TOKEN_CONFIG && !env.TOKEN_POOL) {
    const tokenFile = path.resolve(APP_ROOT, 'token_config.json');
    if (fs.existsSync(tokenFile)) {
      env.LOCKET_TOKEN_CONFIG = fs.readFileSync(tokenFile, 'utf8').replace(/^\uFEFF/, '').trim();
    }
  }

  for (const [k, v] of Object.entries(process.env)) {
    if (v !== undefined) {
      env[k] = v;
    }
  }

  return env;
}

export function loadSeedAccounts(): LocketSeedAccount[] {
  const filePath = path.resolve(APP_ROOT, 'accounts.txt');
  if (!fs.existsSync(filePath)) return [];
  const raw = fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, '');
  const accounts: LocketSeedAccount[] = [];
  for (const lineRaw of raw.split(/\r?\n/)) {
    const line = lineRaw.trim();
    if (!line || line.startsWith('#')) continue;
    if (PLACEHOLDER_ACCOUNTS.has(line.toLowerCase())) continue;
    const sep = line.indexOf('|');
    if (sep <= 0) continue;
    const email = line.slice(0, sep).trim();
    const password = line.slice(sep + 1).trim();
    if (email && password) {
      accounts.push({ email, password });
    }
  }
  return accounts;
}
