import type { EnvConfig, LocketSeedAccount, ResolvedLocketTarget } from './types.js';

interface CachedFirebaseToken {
  idToken: string;
  expiresAtMs: number;
}

const tokenCache = new Map<string, CachedFirebaseToken>();

const DEFAULT_FIREBASE_HEADERS = {
  Accept: '*/*',
  'Accept-Language': 'en',
  'Content-Type': 'application/json',
  'User-Agent': 'FirebaseAuth.iOS/10.23.1 com.locket.Locket/1.82.0 iPhone/18.0 hw/iPhone12_1',
  'X-Client-Version': 'iOS/FirebaseSDK/10.23.1/FirebaseCore-iOS',
  'X-Ios-Bundle-Identifier': 'com.locket.Locket',
};

async function loginFirebaseAccount(
  account: LocketSeedAccount,
  apiKey: string,
  gmpId: string,
  appCheck: string
): Promise<string | null> {
  const cached = tokenCache.get(account.email);
  if (cached && cached.expiresAtMs - Date.now() > 300_000) {
    return cached.idToken;
  }

  const url = `https://www.googleapis.com/identitytoolkit/v3/relyingparty/verifyPassword?key=${encodeURIComponent(apiKey)}`;
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        ...DEFAULT_FIREBASE_HEADERS,
        ...(appCheck ? { 'X-Firebase-AppCheck': appCheck } : {}),
        ...(gmpId ? { 'X-Firebase-GMPID': gmpId } : {}),
      },
      body: JSON.stringify({
        email: account.email,
        password: account.password,
        returnSecureToken: true,
        clientType: 'CLIENT_TYPE_IOS',
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json().catch(() => null)) as { idToken?: string } | null;
    if (!data?.idToken) return null;
    tokenCache.set(account.email, {
      idToken: data.idToken,
      expiresAtMs: Date.now() + 3_300_000,
    });
    return data.idToken;
  } catch {
    return null;
  }
}

export async function resolveUsernameViaFirebase(
  username: string,
  accounts: LocketSeedAccount[],
  env: EnvConfig
): Promise<ResolvedLocketTarget | null> {
  if (!accounts.length) return null;

  const apiKey = typeof env.FIREBASE_API_KEY === 'string' ? env.FIREBASE_API_KEY.trim() : '';
  const gmpId = typeof env.FIREBASE_GMPID === 'string' ? env.FIREBASE_GMPID.trim() : '';
  const appCheck = typeof env.FIREBASE_APPCHECK === 'string' ? env.FIREBASE_APPCHECK.trim() : '';
  if (!apiKey) return null;

  for (const acc of accounts) {
    const idToken = await loginFirebaseAccount(acc, apiKey, gmpId, appCheck);
    if (!idToken) continue;

    try {
      const res = await fetch('https://api.locketcamera.com/getUserByUsername', {
        method: 'POST',
        headers: {
          ...DEFAULT_FIREBASE_HEADERS,
          Authorization: `Bearer ${idToken}`,
          ...(appCheck ? { 'X-Firebase-AppCheck': appCheck } : {}),
          ...(gmpId ? { 'X-Firebase-GMPID': gmpId } : {}),
        },
        body: JSON.stringify({ data: { username } }),
      });

      if (res.status === 401 || res.status === 403) {
        tokenCache.delete(acc.email);
        continue;
      }

      if (!res.ok) continue;

      const json = (await res.json().catch(() => null)) as {
        data?: Record<string, unknown>;
        result?: Record<string, unknown>;
      } | null;
      const user = json?.data || json?.result;
      if (!user || typeof user !== 'object') continue;

      const uid = typeof user.uid === 'string' ? user.uid : null;
      if (!uid) continue;

      const first = typeof user.first_name === 'string' ? user.first_name : '';
      const last = typeof user.last_name === 'string' ? user.last_name : '';
      const fullName = `${first} ${last}`.trim() || `User @${username}`;
      const avatar = typeof user.profile_picture_url === 'string' ? user.profile_picture_url : null;

      return {
        uid,
        username: typeof user.username === 'string' ? user.username : username,
        name: fullName,
        avatar,
        source: 'firebase',
        httpStatus: 200,
      };
    } catch {
      continue;
    }
  }

  return null;
}
