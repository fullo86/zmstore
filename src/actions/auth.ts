"use server";

import { createHash, randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { Op } from "sequelize";
import { User, Role } from "@/models";
import {
  createSession, destroySession, getCurrentUser,
} from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { checkRateLimit, ipRateKey, resetRateLimit } from "@/lib/rate-limit";
import { requestIp, tooManyRequestsMessage } from "@/lib/request-context";
import {
  loginSchema, registerSchema, forgotPasswordSchema, resetPasswordSchema, formatZodError,
} from "@/lib/validations";
import { mergeGuestCart } from "@/services/cart.service";
import { sendVerificationEmail } from "@/services/verification.service";
import { getEmailBrand } from "@/lib/email/brand";
import { passwordResetEmail } from "@/lib/email/templates/password-reset";
import { passwordChangedEmail } from "@/lib/email/templates/password-changed";
import { queueMail } from "@/lib/mailer";
import { env } from "@/lib/env";
import type { ActionState } from "@/actions/types";

const CUSTOMER_ROLE_ID = 4;

function field(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: field(formData, "email"),
    password: field(formData, "password"),
  });
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const limit = checkRateLimit(`login:${parsed.data.email}`, 8, 10 * 60_000);
  if (!limit.allowed) {
    return { ok: false, message: tooManyRequestsMessage(limit.retryAfterSeconds) };
  }

  const user = await User.findOne({
    where: { email: parsed.data.email },
    include: [{ model: Role, as: "role" }],
  });
  if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) {
    // Only failed attempts consume the IP budget, so shared/CGNAT addresses
    // are not penalised by legitimate logins.
    const ip = await requestIp();
    const ipLimit = checkRateLimit(ipRateKey("login-ip", ip), 30, 10 * 60_000);
    if (!ipLimit.allowed) {
      return { ok: false, message: tooManyRequestsMessage(ipLimit.retryAfterSeconds) };
    }
    return { ok: false, message: "Email atau password salah." };
  }
  if (user.status !== "active") {
    return { ok: false, message: "Akun kamu tidak aktif. Hubungi layanan pelanggan." };
  }

  await user.update({ last_login_at: new Date() });
  resetRateLimit(`login:${parsed.data.email}`);
  await createSession(user.id);
  await mergeGuestCart(user.id);

  const isStaff = ["SUPER_ADMIN", "ADMIN", "STAFF"].includes(user.role?.name ?? "");
  const redirectTo = String(formData.get("redirectTo") ?? "");
  const safeRedirect = redirectTo.startsWith("/") && !redirectTo.startsWith("//") ? redirectTo : null;
  redirect(isStaff ? "/admin/dashboard" : safeRedirect ?? "/account");
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: field(formData, "name"),
    email: field(formData, "email"),
    phone: field(formData, "phone"),
    password: field(formData, "password"),
    confirm_password: field(formData, "confirm_password"),
  });
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const ip = await requestIp();
  const ipLimit = checkRateLimit(ipRateKey("register-ip", ip), 30, 60 * 60_000);
  const emailLimit = checkRateLimit(`register:${parsed.data.email}`, 5, 60 * 60_000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    const retryAfter = Math.max(ipLimit.retryAfterSeconds, emailLimit.retryAfterSeconds);
    return { ok: false, message: tooManyRequestsMessage(retryAfter, "minutes") };
  }

  const existing = await User.findOne({ where: { email: parsed.data.email } });
  if (existing) return { ok: false, errors: { email: "Email sudah terdaftar." } };

  const user = await User.create({
    role_id: CUSTOMER_ROLE_ID,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone || null,
    password_hash: await hashPassword(parsed.data.password),
    status: "active",
  });

  await createSession(user.id);
  await mergeGuestCart(user.id);

  // Email verifikasi tidak boleh menggagalkan registrasi.
  try {
    await sendVerificationEmail(user);
  } catch (error) {
    console.error("[registerAction] gagal mengirim email verifikasi", error);
  }

  redirect("/account");
}

export async function logoutAction() {
  await destroySession();
  redirect("/");
}

export async function forgotPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: field(formData, "email") });
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const limit = checkRateLimit(`forgot:${parsed.data.email}`, 3, 15 * 60_000);
  const ip = await requestIp();
  const ipLimit = checkRateLimit(ipRateKey("forgot-ip", ip), 10, 15 * 60_000);
  if (!limit.allowed || !ipLimit.allowed) {
    const retryAfter = Math.max(limit.retryAfterSeconds, ipLimit.retryAfterSeconds);
    return { ok: false, message: tooManyRequestsMessage(retryAfter) };
  }

  const user = await User.findOne({ where: { email: parsed.data.email } });
  const generic = {
    ok: true,
    message: "Jika email terdaftar, tautan reset password akan dikirim. Periksa inbox dan folder spam.",
  };

  if (!user) return generic;

  const token = randomBytes(32).toString("hex");
  await user.update({
    reset_token_hash: createHash("sha256").update(token).digest("hex"),
    reset_token_expires_at: new Date(Date.now() + 60 * 60 * 1000),
  });

  const resetUrl = `${env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/reset-password?token=${token}`;

  try {
    const brand = await getEmailBrand();
    const content = passwordResetEmail(
      { name: user.name, resetUrl, expiresMinutes: 60 },
      brand,
    );
    queueMail({
      to: user.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      meta: { userId: user.id, orderId: null, template: "password-reset" },
    });
  } catch (error) {
    console.error("[forgotPasswordAction] gagal mengirim email reset", error);
  }

  if (env.NODE_ENV !== "production") {
    return { ...generic, resetUrl, message: "Mode development: gunakan tautan reset di bawah ini." };
  }
  return generic;
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({
    token: field(formData, "token"),
    password: field(formData, "password"),
    confirm_password: field(formData, "confirm_password"),
  });
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const ip = await requestIp();
  const ipLimit = checkRateLimit(ipRateKey("reset-password-ip", ip), 10, 15 * 60_000);
  if (!ipLimit.allowed) {
    return { ok: false, message: tooManyRequestsMessage(ipLimit.retryAfterSeconds) };
  }

  const hash = createHash("sha256").update(parsed.data.token).digest("hex");
  const user = await User.findOne({
    where: {
      reset_token_hash: hash,
      reset_token_expires_at: { [Op.gt]: new Date() },
    },
  });
  if (!user) return { ok: false, message: "Tautan reset tidak valid atau sudah kedaluwarsa." };

  const changedAt = new Date();
  await user.update({
    password_hash: await hashPassword(parsed.data.password),
    reset_token_hash: null,
    reset_token_expires_at: null,
  });

  try {
    const brand = await getEmailBrand();
    const content = passwordChangedEmail(
      { name: user.name, changedAt, email: user.email },
      brand,
    );
    queueMail({
      to: user.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      meta: { userId: user.id, orderId: null, template: "password-changed" },
    });
  } catch (error) {
    console.error("[resetPasswordAction] gagal mengirim email konfirmasi", error);
  }

  return { ok: true, message: "Password berhasil diperbarui. Silakan masuk dengan password baru." };
}

export async function requireSessionUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
