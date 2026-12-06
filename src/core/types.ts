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
  GEMINI_API_KEY?: string;
  GEMINI_API_KEYS?: string;
  GEMINI_API_KEY_1?: string;
  GEMINI_API_KEY_2?: string;
  GEMINI_API_KEY_3?: string;
  GEMINI_API_KEY_4?: string;
  GEMINI_API_KEY_5?: string;
  GEMINI_API_KEY_6?: string;
  GEMINI_API_KEY_7?: string;
  GEMINI_API_KEY_8?: string;
  GEMINI_API_KEY_9?: string;
  GEMINI_API_KEY_10?: string;
  GEMINI_IMAGE_MODEL?: string;
  OPENAI_API_KEY?: string;
  OPENAI_API_KEYS?: string;
  OPENAI_API_KEY_1?: string;
  OPENAI_API_KEY_2?: string;
  OPENAI_API_KEY_3?: string;
  OPENAI_API_KEY_4?: string;
  OPENAI_API_KEY_5?: string;
  OPENAI_API_KEY_6?: string;
  OPENAI_API_KEY_7?: string;
  OPENAI_API_KEY_8?: string;
  OPENAI_API_KEY_9?: string;
  OPENAI_API_KEY_10?: string;
  OPENAI_IMAGE_MODEL?: string;
  WORKERS_AI_MODEL?: string;
  ADMIN_PASSWORD?: string;
  MITM_PUBLIC_IP?: string;
  MITM_CA_CERT_PEM?: string;
  AI?: AiBinding;
  AI_CACHE?: KvNamespaceBinding;
  PORT?: string;
  [key: string]: unknown;
}

export interface AiBinding {
  run(model: string, inputs: Record<string, unknown>): Promise<unknown>;
}

export interface KvNamespaceBinding {
  get(key: string, type?: 'text' | 'json' | 'arrayBuffer' | 'stream'): Promise<unknown>;
  getWithMetadata<M = Record<string, unknown>>(
    key: string,
    type: 'arrayBuffer',
  ): Promise<{ value: ArrayBuffer | null; metadata: M | null }>;
  put(key: string, value: string | ArrayBuffer | ArrayBufferView | ReadableStream, options?: { expirationTtl?: number; metadata?: Record<string, unknown> }): Promise<void>;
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
