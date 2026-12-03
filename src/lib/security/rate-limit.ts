import crypto from "crypto";
import type { NextRequest } from "next/server";

type BucketEntry = {
  timestamps: number[];
};

const globalRateStore = globalThis as unknown as {
  __nduRateLimitStore?: Map<string, BucketEntry>;
};

const store = globalRateStore.__nduRateLimitStore ?? new Map<string, BucketEntry>();
if (!globalRateStore.__nduRateLimitStore) {
  globalRateStore.__nduRateLimitStore = store;
}

export interface RateLimitConfig {
  bucket: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function getClientIp(request: NextRequest | Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "127.0.0.1";
}

/**
 * Sliding-window rate limiter.
 * Note: For multi-instance horizontal deployments, replace this Map with Redis (e.g., Upstash / ioredis).
 */
export function checkRateLimit(
  request: NextRequest | Request,
  config: RateLimitConfig
): RateLimitResult {
  const ip = getClientIp(request);
  const key = `${config.bucket}:${crypto.createHash("sha256").update(ip).digest("hex").slice(0, 16)}`;
  const now = Date.now();
  const windowStart = now - config.windowMs;

  const entry = store.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > windowStart);

  if (entry.timestamps.length >= config.limit) {
    const oldest = entry.timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + config.windowMs - now) / 1000));
    store.set(key, entry);
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  entry.timestamps.push(now);
  store.set(key, entry);

  // Opportunistic cleanup to keep memory bounded
  if (store.size > 5000) {
    for (const [k, v] of store.entries()) {
      if (v.timestamps.every((ts) => ts <= windowStart)) {
        store.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, config.limit - entry.timestamps.length),
    retryAfterSeconds: 0,
  };
}
