export interface EnvConfig {
  DNS_DOH_URL?: string;
  DNS_DOT_HOST?: string;
  LOCKET_TOKEN_CONFIG?: string;
  LOCKET_TOKEN_CONFIG_1?: string;
  LOCKET_TOKEN_CONFIG_2?: string;
  LOCKET_TOKEN_CONFIG_3?: string;
  LOCKET_TOKEN_CONFIG_4?: string;
  TOKEN_POOL?: string;
  TOKEN_POOL_1?: string;
  TOKEN_POOL_2?: string;
  TOKEN_POOL_3?: string;
  TOKEN_POOL_4?: string;
  TOKEN_POOL_5?: string;
  LOCKET_RETENTION_CHECK_MS?: string;
  LOCKET_WEB_BASE?: string;
  REVENUECAT_API_BASE?: string;
  FIREBASE_API_KEY?: string;
  FIREBASE_GMPID?: string;
  FIREBASE_APPCHECK?: string;
  PORT?: string;
  [key: string]: unknown;
}

export interface TokenConfig {
  name?: string;
  fetch_token: string;
  app_transaction: string;
  hash_params?: string;
  hash_headers?: string;
  is_sandbox?: boolean;
  transaction_id?: string;
  authorization: string;
  product_id?: string;
  price?: string;
  normal_duration?: string;
}

export interface ResolvedLocketTarget {
  uid: string | null;
  username: string | null;
  name?: string;
  avatar?: string | null;
  source?: 'uid' | 'invite' | 'web' | 'firebase';
  notFound?: boolean;
  httpStatus?: number;
  error?: string;
}

export interface GoldStatusResult {
  state: 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'ERROR' | 'UNKNOWN';
  active: boolean;
  expired?: boolean;
  expires: string | null;
  expiresTimestamp: number | null;
  reason?: string;
}

export interface InjectGoldResult {
  success: boolean;
  uid: string;
  status: GoldStatusResult;
  httpStatus?: number;
  earlyStopReason?: string;
  error?: string;
  tokenSlot?: string;
  tokenName?: string;
  retained?: boolean;
  poolSize?: number;
  attempts?: number;
  rotatedFrom?: string[];
  burstPulses?: number;
}

export interface BurstResyncOptions {
  pulses?: number;
  intervalMs?: number;
  maxDurationMs?: number;
  skipInitial?: boolean;
  initialResult?: InjectGoldResult;
}

export interface PoolTokenEntry {
  slot: string;
  config: TokenConfig;
}

export interface TokenPoolSummaryItem {
  slot: string;
  name: string;
  isSandbox: boolean;
  productId: string | null;
}

export interface LocketSeedAccount {
  email: string;
  password: string;
}
