export type RateLimitResult = {
  allowed: boolean;
  retryAfter: number;
};

export type RateLimiterOptions = {
  interval: number;
  maxRequests: number;
};

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

export function createRateLimiter(options: RateLimiterOptions) {
  const entries = new Map<string, RateLimitEntry>();

  function check(key: string): RateLimitResult {
    const now = Date.now();

    const current = entries.get(key);

    if (!current || current.resetAt <= now) {
      entries.set(key, { count: 1, resetAt: now + options.interval });

      return { allowed: true, retryAfter: 0 };
    }

    current.count += 1;
    entries.set(key, current);

    if (current.count <= options.maxRequests) {
      return { allowed: true, retryAfter: 0 };
    }

    const retryAfterMs = Math.max(current.resetAt - now, 0);
    const retryAfterSeconds = Math.ceil(retryAfterMs / 1000);

    return { allowed: false, retryAfter: retryAfterSeconds };
  }

  return { check };
}
