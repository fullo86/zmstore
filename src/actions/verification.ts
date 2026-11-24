"use server";

import { getCurrentUser } from "@/lib/auth";
import { checkRateLimit, ipRateKey } from "@/lib/rate-limit";
import { requestIp, tooManyRequestsMessage } from "@/lib/request-context";
import { sendVerificationEmail } from "@/services/verification.service";
import type { ActionState } from "@/actions/types";

export async function resendVerificationAction(): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Masuk terlebih dahulu untuk mengirim ulang verifikasi." };
  if (user.emailVerified) return { ok: true, message: "Email kamu sudah terverifikasi." };

  const limit = checkRateLimit(`verify:${user.id}`, 3, 15 * 60_000);
  const ip = await requestIp();
  const ipLimit = checkRateLimit(ipRateKey("verify-ip", ip), 10, 15 * 60_000);
  if (!limit.allowed || !ipLimit.allowed) {
    return {
      ok: false,
      message: tooManyRequestsMessage(Math.max(limit.retryAfterSeconds, ipLimit.retryAfterSeconds), "minutes"),
    };
  }

  try {
    await sendVerificationEmail(user);
    return { ok: true, message: "Email verifikasi baru sudah dikirim. Periksa inbox dan folder spam." };
  } catch (error) {
    console.error("[resendVerificationAction]", error);
    return { ok: false, message: "Gagal mengirim email verifikasi. Coba lagi nanti." };
  }
}
