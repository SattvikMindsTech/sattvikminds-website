// Minimal Cloudflare D1 & Pages Function interfaces (zero external @cloudflare/workers-types needed)
export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<{ success: boolean }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

export interface Env {
  DB?: D1DatabaseLike;
  ADMIN_PASSWORD?: string;
}

export interface PagesContext {
  request: Request;
  env: Env;
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders,
    },
  });
}

export function errorResponse(
  message: string,
  status = 400,
  extraHeaders?: Record<string, string>
): Response {
  return jsonResponse({ ok: false, error: message }, status, extraHeaders);
}

/**
 * Verifies admin requests via either:
 * 1. Cloudflare Zero Trust Access header (`CF-Access-Authenticated-User-Email`), OR
 * 2. Matching `X-Admin-Token` header against the server-side `ADMIN_PASSWORD` secret.
 */
export function isAdminAuthorized(request: Request, env: Env): boolean {
  const accessEmail = request.headers.get('CF-Access-Authenticated-User-Email');
  if (accessEmail && accessEmail.trim().includes('@')) {
    return true;
  }

  const configuredSecret = (env.ADMIN_PASSWORD ?? '').trim();
  if (!configuredSecret) {
    return false;
  }

  const providedToken = (request.headers.get('X-Admin-Token') ?? '').trim();
  if (!providedToken || providedToken.length !== configuredSecret.length) {
    return false;
  }

  // Constant-time string comparison
  let mismatch = 0;
  for (let i = 0; i < configuredSecret.length; i += 1) {
    mismatch |=
      configuredSecret.charCodeAt(i) ^ providedToken.charCodeAt(i);
  }
  return mismatch === 0;
}

export function safeText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

/**
 * Allows only root-relative paths ("/...") or HTTPS URLs to prevent
 * javascript:, data:, or vbscript: URI injection in CMS image fields.
 */
export function safeAssetUrl(value: unknown, fallback: string): string {
  const raw = safeText(value, 300);
  if (!raw) return fallback;
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:') return raw;
  } catch {
    // Fall through to default
  }
  return fallback;
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP');
  if (cfIp && cfIp.trim()) return cfIp.trim().slice(0, 64);
  const forwarded = request.headers.get('X-Forwarded-For');
  if (forwarded && forwarded.trim()) {
    return forwarded.split(',')[0].trim().slice(0, 64) || 'unknown';
  }
  return 'unknown';
}

export function isBodyTooLarge(request: Request, maxBytes: number): boolean {
  const rawLen = request.headers.get('Content-Length');
  if (!rawLen) return false;
  const len = Number(rawLen);
  return Number.isFinite(len) && len > maxBytes;
}

// Bounded in-memory sliding-window limiter (per Worker isolate — best-effort
// burst defense alongside Cloudflare's edge WAF/rate-limiting rules).
const RATE_BUCKETS = new Map<string, number[]>();
const MAX_RATE_BUCKETS = 2000;

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number
): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (RATE_BUCKETS.size > MAX_RATE_BUCKETS) {
    // Evict oldest bucket entries to keep isolate memory bounded
    const keysToDelete: string[] = [];
    for (const [k, stamps] of RATE_BUCKETS.entries()) {
      if (stamps.length === 0 || stamps[stamps.length - 1] < cutoff) {
        keysToDelete.push(k);
      }
      if (keysToDelete.length >= 250) break;
    }
    for (const k of keysToDelete) RATE_BUCKETS.delete(k);
    if (RATE_BUCKETS.size > MAX_RATE_BUCKETS) {
      const firstKey = RATE_BUCKETS.keys().next().value;
      if (typeof firstKey === 'string') RATE_BUCKETS.delete(firstKey);
    }
  }

  const existing = (RATE_BUCKETS.get(bucketKey) ?? []).filter((t) => t > cutoff);
  if (existing.length >= maxRequests) {
    RATE_BUCKETS.set(bucketKey, existing);
    const oldest = existing[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    return { limited: true, retryAfterSec };
  }

  existing.push(now);
  RATE_BUCKETS.set(bucketKey, existing);
  return { limited: false, retryAfterSec: 0 };
}

export function guardFailedAdminAuth(
  request: Request,
  env: Env,
  scope: string
): Response | null {
  if (isAdminAuthorized(request, env)) return null;
  const ip = getClientIp(request);
  const rl = checkRateLimit(`auth-fail:${scope}:${ip}`, 15, 5 * 60 * 1000);
  if (rl.limited) {
    return errorResponse(
      'Too many unauthorized attempts. Please try again later.',
      429,
      { 'Retry-After': String(rl.retryAfterSec) }
    );
  }
  return errorResponse(
    'Unauthorized. Provide a valid admin passcode or Cloudflare Access login.',
    401
  );
}
