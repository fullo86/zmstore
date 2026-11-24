"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { newsletterSchema, formatZodError } from "@/lib/validations";
import { NewsletterSubscriber } from "@/models";
import { checkRateLimit, ipRateKey } from "@/lib/rate-limit";
import { requestIp, tooManyRequestsMessage } from "@/lib/request-context";
import { getEmailBrand } from "@/lib/email/brand";
import { newsletterConfirmationEmail } from "@/lib/email/templates/newsletter-confirmation";
import { queueMail } from "@/lib/mailer";
import type { ActionState } from "@/actions/types";

export async function subscribeNewsletterAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = newsletterSchema.safeParse({ email: String(formData.get("email") ?? "") });
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };

  const ip = await requestIp();
  const ipLimit = checkRateLimit(ipRateKey("newsletter-ip", ip), 30, 60 * 60_000);
  const emailLimit = checkRateLimit(`newsletter:${parsed.data.email}`, 3, 60 * 60_000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    const retryAfter = Math.max(ipLimit.retryAfterSeconds, emailLimit.retryAfterSeconds);
    return { ok: false, message: tooManyRequestsMessage(retryAfter, "minutes") };
  }

  try {
    const [row, created] = await NewsletterSubscriber.findOrCreate({
      where: { email: parsed.data.email },
      defaults: { email: parsed.data.email, is_active: true },
    });
    const reactivated = !created && !row.is_active;
    if (reactivated) await row.update({ is_active: true });

    if (created || reactivated) {
      try {
        const brand = await getEmailBrand();
        const content = newsletterConfirmationEmail({ email: parsed.data.email }, brand);
        queueMail({
          to: parsed.data.email,
          subject: content.subject,
          html: content.html,
          text: content.text,
          meta: { userId: null, orderId: null, template: "newsletter-confirmation" },
        });
      } catch (error) {
        console.error("[subscribeNewsletterAction] gagal mengirim email konfirmasi", error);
      }
    }

    revalidatePath("/admin/newsletter");
    return { ok: true, message: "Terima kasih! Kamu sudah berlangganan kabar terbaru ZMSTORE." };
  } catch {
    return { ok: false, message: "Gagal mendaftar newsletter. Coba lagi." };
  }
}

export async function unsubscribeNewsletterAction(email: string): Promise<ActionState> {
  const parsed = z.string().email().safeParse(email);
  if (!parsed.success) return { ok: false, message: "Email tidak valid." };

  const ip = await requestIp();
  const ipLimit = checkRateLimit(ipRateKey("unsubscribe-ip", ip), 20, 60 * 60_000);
  if (!ipLimit.allowed) return { ok: false, message: tooManyRequestsMessage(ipLimit.retryAfterSeconds, "minutes") };

  await NewsletterSubscriber.update({ is_active: false }, { where: { email: parsed.data } });
  revalidatePath("/admin/newsletter");
  return { ok: true, message: "Berhenti berlangganan berhasil." };
}
