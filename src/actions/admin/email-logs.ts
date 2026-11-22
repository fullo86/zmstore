"use server";

import { revalidatePath } from "next/cache";
import { EmailLog } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { isOrderTemplate, sendOrderEmail } from "@/services/notification.service";
import type { ActionState } from "@/actions/types";

export async function resendEmailAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("email_logs.view");
  const id = Number(formData.get("id"));
  if (!id) return { ok: false, message: "Log email tidak valid." };

  const log = await EmailLog.findByPk(id);
  if (!log) return { ok: false, message: "Log email tidak ditemukan." };
  if (!log.order_id || !isOrderTemplate(log.template)) {
    return { ok: false, message: "Hanya email terkait pesanan yang dapat dikirim ulang." };
  }

  const result = await sendOrderEmail(log.order_id, log.template, { force: true });
  await logActivity({
    user,
    action: "email.resend",
    subjectType: "email_log",
    subjectId: log.id,
    description: `Mengirim ulang email ${log.template} untuk pesanan #${log.order_id}`,
    properties: { to: log.to_email, ok: result.ok },
  });

  revalidatePath("/admin/email-logs");
  if (!result.ok) {
    return { ok: false, message: result.error ?? "Gagal mengirim ulang email." };
  }
  return { ok: true, message: "Email dijadwalkan ulang." };
}
