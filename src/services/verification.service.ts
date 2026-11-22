import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { Op } from "sequelize";
import { sequelize, EmailVerificationToken, User } from "@/models";
import { env } from "@/lib/env";
import { getEmailBrand } from "@/lib/email/brand";
import { verificationEmail } from "@/lib/email/templates/verification";
import { welcomeEmail } from "@/lib/email/templates/welcome";
import { queueMail } from "@/lib/mailer";

export const VERIFICATION_TOKEN_TTL_HOURS = 24;

function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

export function buildVerificationUrl(rawToken: string): string {
  const base = env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  return `${base}/verify-email?token=${encodeURIComponent(rawToken)}`;
}

export async function issueVerificationToken(userId: number): Promise<string> {
  const raw = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_TTL_HOURS * 60 * 60 * 1000);

  await sequelize.transaction(async (t) => {
    // Hanya satu token aktif per user; token lama yang belum dipakai dibatalkan.
    await EmailVerificationToken.destroy({
      where: { user_id: userId, used_at: { [Op.is]: null } },
      transaction: t,
    });
    await EmailVerificationToken.create({
      user_id: userId,
      token_hash: hashToken(raw),
      expires_at: expiresAt,
      used_at: null,
    }, { transaction: t });
  });

  return raw;
}

/** Buat token baru dan kirim email verifikasi (fire-and-forget setelah response). */
export async function sendVerificationEmail(user: Pick<User, "id" | "name" | "email">): Promise<{ verifyUrl: string }> {
  const raw = await issueVerificationToken(user.id);
  const verifyUrl = buildVerificationUrl(raw);
  const brand = await getEmailBrand();
  const content = verificationEmail(
    { name: user.name, verifyUrl, expiresHours: VERIFICATION_TOKEN_TTL_HOURS },
    brand,
  );

  queueMail({
    to: user.email,
    subject: content.subject,
    html: content.html,
    text: content.text,
    meta: { userId: user.id, orderId: null, template: "verification" },
  });

  return { verifyUrl };
}

export type VerifyEmailStatus = "success" | "already" | "expired" | "invalid";

export interface VerifyEmailResult {
  status: VerifyEmailStatus;
  name?: string;
  email?: string;
}

export async function verifyEmailToken(rawToken: string): Promise<VerifyEmailResult> {
  if (!rawToken || rawToken.length < 20) return { status: "invalid" };

  const token = await EmailVerificationToken.findOne({
    where: { token_hash: hashToken(rawToken) },
    include: [{ model: User, as: "user" }],
  });

  if (!token || !token.user) return { status: "invalid" };

  const user = token.user;

  if (token.used_at) {
    return user.email_verified_at
      ? { status: "already", name: user.name, email: user.email }
      : { status: "invalid", name: user.name, email: user.email };
  }

  if (token.expires_at.getTime() <= Date.now()) {
    return { status: "expired", name: user.name, email: user.email };
  }

  const wasVerified = Boolean(user.email_verified_at);
  const verifiedAt = new Date();

  await sequelize.transaction(async (t) => {
    await token.update({ used_at: verifiedAt }, { transaction: t });
    if (!wasVerified) {
      await user.update({ email_verified_at: verifiedAt }, { transaction: t });
    }
  });

  if (!wasVerified) {
    const brand = await getEmailBrand();
    const content = welcomeEmail({ name: user.name }, brand);
    queueMail({
      to: user.email,
      subject: content.subject,
      html: content.html,
      text: content.text,
      meta: { userId: user.id, orderId: null, template: "welcome" },
    });
  }

  return { status: wasVerified ? "already" : "success", name: user.name, email: user.email };
}
