import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRateLimiter } from "@/lib/rate-limit/limiter";

describe("rate limiter", () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  it("allows requests under the limit", () => {
    const limiter = createRateLimiter({ interval: 60_000, maxRequests: 3 });

    expect(limiter.check("ip-1").allowed).toBe(true);
    expect(limiter.check("ip-1").allowed).toBe(true);
    expect(limiter.check("ip-1").allowed).toBe(true);
  });

  it("blocks requests exceeding the limit", () => {
    const limiter = createRateLimiter({ interval: 60_000, maxRequests: 2 });

    limiter.check("ip-1");
    limiter.check("ip-1");
    const third = limiter.check("ip-1");

    expect(third.allowed).toBe(false);
    expect(third.retryAfter).toBeGreaterThan(0);
  });

  it("resets the window after interval expires", () => {
    vi.useFakeTimers();

    const limiter = createRateLimiter({ interval: 10_000, maxRequests: 1 });

    expect(limiter.check("ip-1").allowed).toBe(true);
    expect(limiter.check("ip-1").allowed).toBe(false);

    vi.advanceTimersByTime(10_001);

    expect(limiter.check("ip-1").allowed).toBe(true);
  });

  it("tracks limits independently per key", () => {
    const limiter = createRateLimiter({ interval: 60_000, maxRequests: 1 });

    expect(limiter.check("ip-1").allowed).toBe(true);
    expect(limiter.check("ip-1").allowed).toBe(false);
    expect(limiter.check("ip-2").allowed).toBe(true);
  });
});
