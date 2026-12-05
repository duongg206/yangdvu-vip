import type { EnvConfig } from './types.js';

export const ADMIN_COOKIE_NAME = 'ydv_admin_session';
const SESSION_TTL_SECONDS = 7 * 24 * 60 * 60;

const encoder = new TextEncoder();

export function isAuthEnabled(env: EnvConfig): boolean {
  return typeof env.ADMIN_PASSWORD === 'string' && env.ADMIN_PASSWORD.trim().length > 0;
}

function getConfiguredPassword(env: EnvConfig): string {
  return typeof env.ADMIN_PASSWORD === 'string' ? env.ADMIN_PASSWORD.trim() : '';
}

function toHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256(text: string): Promise<Uint8Array> {
  const buf = await crypto.subtle.digest('SHA-256', encoder.encode(text));
  return new Uint8Array(buf);
}

async function importHmacKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(`ydv-session-v1:${secret}`),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

async function signPayload(secret: string, payload: string): Promise<string> {
  const key = await importHmacKey(secret);
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  return toHex(new Uint8Array(sig));
}

export async function verifyAdminPassword(inputPassword: string, expectedPassword: string): Promise<boolean> {
  const cleanExpected = expectedPassword.trim();
  const cleanInput = inputPassword.trim();
  if (!cleanExpected || !cleanInput) return false;
  const [hashA, hashB] = await Promise.all([sha256(cleanInput), sha256(cleanExpected)]);
  return timingSafeEqualBytes(hashA, hashB);
}

export async function createSessionToken(password: string): Promise<string> {
  const expSec = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = new Uint8Array(12);
  crypto.getRandomValues(nonce);
  const payload = `${expSec}.${toHex(nonce)}`;
  const sigHex = await signPayload(password.trim(), payload);
  return `${payload}.${sigHex}`;
}

export function extractCookieValue(cookieHeader: string | null | undefined, name: string): string {
  if (!cookieHeader) return '';
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const k = part.slice(0, eq).trim();
    if (k === name) {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return '';
}

export async function verifySessionCookie(cookieHeader: string | null | undefined, password: string): Promise<boolean> {
  const cleanPassword = password.trim();
  if (!cleanPassword) return false;
  const token = extractCookieValue(cookieHeader, ADMIN_COOKIE_NAME);
  if (!token) return false;
  const segments = token.split('.');
  if (segments.length !== 3) return false;
  const [expStr, nonceHex, sigHex] = segments;
  if (!/^\d{10,13}$/.test(expStr) || !/^[a-f0-9]{24}$/i.test(nonceHex) || !/^[a-f0-9]{64}$/i.test(sigHex)) {
    return false;
  }
  const expSec = Number(expStr);
  if (!Number.isFinite(expSec) || expSec <= Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expectedSig = await signPayload(cleanPassword, `${expStr}.${nonceHex}`);
  return timingSafeEqualBytes(encoder.encode(sigHex.toLowerCase()), encoder.encode(expectedSig.toLowerCase()));
}

export async function isAuthorizedRequest(
  env: EnvConfig,
  cookieHeader: string | null | undefined,
): Promise<boolean> {
  if (!isAuthEnabled(env)) return true;
  return verifySessionCookie(cookieHeader, getConfiguredPassword(env));
}

export function buildSessionSetCookie(token: string, isHttps: boolean): string {
  const attrs = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isHttps) attrs.push('Secure');
  return attrs.join('; ');
}

export function buildClearSessionCookie(isHttps: boolean): string {
  const attrs = [
    `${ADMIN_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=0',
  ];
  if (isHttps) attrs.push('Secure');
  return attrs.join('; ');
}

export const LOGIN_HTML = `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>YangDvu VIP · Đăng nhập Admin</title>
  <style>
    :root {
      --bg: #0b0e14; --card: #131823; --border: #232b3d;
      --gold: #f5b942; --text: #edf2f7; --muted: #94a3b8; --red: #f87171;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0; min-height: 100vh; display: flex; align-items: center; justify-content: center;
      background: radial-gradient(circle at top, #1b2234 0%, var(--bg) 62%);
      color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 20px;
    }
    .box {
      width: 100%; max-width: 400px; background: var(--card); border: 1px solid var(--border);
      border-radius: 16px; padding: 24px; box-shadow: 0 20px 50px rgba(0,0,0,.45);
    }
    h1 { margin: 0 0 6px; font-size: 20px; color: var(--gold); }
    p { margin: 0 0 18px; font-size: 13px; color: var(--muted); line-height: 1.5; }
    label { display: block; font-size: 13px; color: var(--muted); margin-bottom: 6px; }
    input {
      width: 100%; padding: 11px 12px; border-radius: 10px; border: 1px solid var(--border);
      background: #0d1119; color: var(--text); font-size: 14px; outline: none;
    }
    input:focus { border-color: var(--gold); }
    button {
      width: 100%; margin-top: 14px; padding: 11px 16px; border: none; border-radius: 10px;
      background: linear-gradient(135deg, #f5b942, #e59400); color: #111; font-weight: 700;
      font-size: 14px; cursor: pointer;
    }
    button:disabled { opacity: .6; cursor: wait; }
    .err { margin-top: 12px; color: var(--red); font-size: 13px; min-height: 18px; }
  </style>
</head>
<body>
  <form class="box" onsubmit="return doLogin(event)">
    <h1>YangDvu VIP · Admin</h1>
    <p>Khu vực quản trị riêng tư (Up Locket Gold, tạo DNS &amp; nạp API Key AI). Nhập mật khẩu Admin để tiếp tục.</p>
    <label for="pw">Mật khẩu Admin</label>
    <input id="pw" type="password" autocomplete="current-password" placeholder="Nhập mật khẩu Admin..." required autofocus />
    <button id="btnLogin" type="submit">Đăng nhập</button>
    <div id="errBox" class="err"></div>
  </form>
  <script>
    async function doLogin(e) {
      e.preventDefault();
      const btn = document.getElementById('btnLogin');
      const err = document.getElementById('errBox');
      const password = document.getElementById('pw').value;
      err.textContent = '';
      btn.disabled = true;
      btn.textContent = 'Đang kiểm tra...';
      try {
        const r = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        const data = await r.json().catch(() => ({}));
        if (!r.ok || !data.success) {
          err.textContent = data.error || 'Sai mật khẩu Admin.';
          return false;
        }
        window.location.reload();
      } catch (ex) {
        err.textContent = 'Lỗi kết nối: ' + String(ex);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Đăng nhập';
      }
      return false;
    }
  </script>
</body>
</html>`;
