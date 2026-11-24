import "server-only";

import { headers } from "next/headers";
import { getClientIp } from "@/lib/rate-limit";

/**
 * Client IP for server actions. `headers()` is unavailable in some contexts
 * (scripts, tests), so errors fall back to the same "local" key used by the
 * rate limiter on direct connections.
 */
export async function requestIp(): Promise<string> {
  try {
    return getClientIp(await headers());
  } catch {
    return "local";
  }
}

/** Formats a "too many requests" message in Indonesian. */
export function tooManyRequestsMessage(retryAfterSeconds: number, unit: "seconds" | "minutes" = "seconds"): string {
  if (unit === "minutes") {
    return `Terlalu banyak permintaan. Coba lagi dalam ${Math.max(1, Math.ceil(retryAfterSeconds / 60))} menit.`;
  }
  return `Terlalu banyak permintaan. Coba lagi dalam ${Math.max(1, retryAfterSeconds)} detik.`;
}
