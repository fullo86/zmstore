type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Rate limiter in-memory sederhana. Cukup untuk single-instance / development.
 * Untuk production multi-instance, ganti dengan Redis (Upstash) di balik API yang sama.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((bucket.resetAt - now) / 1000)),
    };
  }

  bucket.count += 1;
  return { allowed: true, remaining: limit - bucket.count, retryAfterSeconds: 0 };
}

export function resetRateLimit(key: string) {
  buckets.delete(key);
}

/**
 * Best-effort client IP from proxy headers. Falls back to "local" so the
 * limiter still works on direct/local connections without a proxy.
 */
export function getClientIp(headersLike: { get(name: string): string | null } | null | undefined): string {
  const forwarded = headersLike?.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return forwarded;
  const realIp = headersLike?.get("x-real-ip")?.trim();
  return realIp || "local";
}

/** Build a consistent rate-limit key for an IP-scoped rule. */
export function ipRateKey(scope: string, ip: string): string {
  return `${scope}:${ip || "local"}`;
}

// Bersihkan bucket kedaluwarsa secara berkala (tanpa menahan proses).
if (typeof globalThis !== "undefined") {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }, 60_000);
  if (typeof timer === "object" && "unref" in timer) timer.unref();
}
