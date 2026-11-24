import { afterEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, getClientIp, ipRateKey, resetRateLimit } from "@/lib/rate-limit";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("checkRateLimit", () => {
  it("allows requests up to the limit, then blocks until the window resets", () => {
    const key = `test:window:${Math.random()}`;
    const now = vi.spyOn(Date, "now").mockReturnValue(1_000);

    expect(checkRateLimit(key, 2, 60_000)).toMatchObject({ allowed: true, remaining: 1 });
    expect(checkRateLimit(key, 2, 60_000)).toMatchObject({ allowed: true, remaining: 0 });

    const blocked = checkRateLimit(key, 2, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(60);

    now.mockReturnValue(61_001);
    expect(checkRateLimit(key, 2, 60_000)).toMatchObject({ allowed: true, remaining: 1 });
  });

  it("clears a bucket with resetRateLimit", () => {
    const key = `test:reset:${Math.random()}`;
    vi.spyOn(Date, "now").mockReturnValue(5_000);

    checkRateLimit(key, 1, 60_000);
    expect(checkRateLimit(key, 1, 60_000).allowed).toBe(false);

    resetRateLimit(key);
    expect(checkRateLimit(key, 1, 60_000).allowed).toBe(true);
  });

  it("keeps separate counters per key", () => {
    const first = `test:first:${Math.random()}`;
    const second = `test:second:${Math.random()}`;
    vi.spyOn(Date, "now").mockReturnValue(10_000);

    checkRateLimit(first, 1, 60_000);
    expect(checkRateLimit(first, 1, 60_000).allowed).toBe(false);
    expect(checkRateLimit(second, 1, 60_000).allowed).toBe(true);
  });
});

describe("getClientIp", () => {
  it("uses the first address from x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" });
    expect(getClientIp(headers)).toBe("203.0.113.9");
  });

  it("falls back to x-real-ip and then to local", () => {
    expect(getClientIp(new Headers({ "x-real-ip": "198.51.100.4" }))).toBe("198.51.100.4");
    expect(getClientIp(new Headers())).toBe("local");
    expect(getClientIp(null)).toBe("local");
  });

  it("builds stable keys for empty or missing IPs", () => {
    expect(ipRateKey("login-ip", "203.0.113.9")).toBe("login-ip:203.0.113.9");
    expect(ipRateKey("login-ip", "")).toBe("login-ip:local");
  });
});
