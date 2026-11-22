import "server-only";

import nodemailer, { type Transporter } from "nodemailer";
import { after } from "next/server";
import { EmailLog } from "@/models";
import { env, emailConfigured, emailDevMode, emailTransportActive } from "@/lib/env";

export interface MailMeta {
  userId?: number | null;
  orderId?: number | null;
  template: string;
}

export interface MailInput {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  meta: MailMeta;
}

export type MailStatus = "SENT" | "FAILED" | "SKIPPED";

export interface MailResult {
  ok: boolean;
  status: MailStatus;
  messageId?: string;
  error?: string;
}

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_SECURE === "true",
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
    pool: true,
    maxConnections: 3,
    maxMessages: 50,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return transporter;
}

const ENTITY_MAP: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  nbsp: " ",
  middot: "·",
  copy: "©",
};

function decodeEntities(value: string): string {
  return value.replace(/&(#?\w+);/g, (match, entity: string) => ENTITY_MAP[entity] ?? match);
}

/** Konversi HTML email sederhana menjadi teks biasa untuk fallback multipart. */
export function htmlToText(html: string): string {
  return decodeEntities(
    html
      .replace(/<head[\s\S]*?<\/head>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|tr|table|h1|h2|h3|li)>/gi, "\n")
      .replace(/<li[^>]*>/gi, "- ")
      .replace(/<[^>]+>/g, "")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim(),
  );
}

export function extractLinks(html: string): string[] {
  const links: string[] = [];
  const regex = /href="([^"]+)"/gi;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(html)) !== null) {
    const url = decodeEntities(match[1]);
    if (!links.includes(url)) links.push(url);
  }
  return links;
}

async function recordEmailLog(
  input: MailInput,
  status: MailStatus,
  messageId: string | null,
  error: string | null,
): Promise<void> {
  try {
    await EmailLog.create({
      user_id: input.meta.userId ?? null,
      order_id: input.meta.orderId ?? null,
      to_email: input.to,
      template: input.meta.template,
      subject: input.subject,
      status,
      error,
      message_id: messageId,
    });
  } catch (logError) {
    // Logging tidak boleh menggagalkan alur utama.
    console.error("[mailer] gagal menulis email_logs", logError);
  }
}

function logToConsole(input: MailInput, text: string): void {
  const links = extractLinks(input.html);
  console.info("[email:log] email tidak dikirim (mode log / SMTP belum siap)", {
    to: input.to,
    subject: input.subject,
    template: input.meta.template,
    orderId: input.meta.orderId ?? null,
    links,
    preview: text.slice(0, 240),
  });
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function safeErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message.slice(0, 2000);
  return String(error).slice(0, 2000);
}

/**
 * Kirim email. Tidak pernah melempar error ke pemanggil dan selalu mencatat
 * hasilnya ke `email_logs`.
 */
export async function sendMail(input: MailInput): Promise<MailResult> {
  const text = input.text?.trim() || htmlToText(input.html);

  if (!emailTransportActive) {
    logToConsole(input, text);
    const reason = emailDevMode === "log" ? "EMAIL_DEV_MODE=log" : "SMTP belum dikonfigurasi";
    await recordEmailLog(input, "SKIPPED", null, reason);
    return { ok: true, status: "SKIPPED" };
  }

  const from = env.EMAIL_FROM || `${env.NEXT_PUBLIC_STORE_NAME} <no-reply@zmstore.id>`;
  const replyTo = input.replyTo || env.EMAIL_REPLY_TO || undefined;

  let lastError: unknown = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const info = await getTransporter().sendMail({
        from,
        to: input.to,
        subject: input.subject,
        html: input.html,
        text,
        ...(replyTo ? { replyTo } : {}),
      });
      const messageId = info.messageId ?? null;
      await recordEmailLog(input, "SENT", messageId, null);
      return { ok: true, status: "SENT", ...(messageId ? { messageId } : {}) };
    } catch (error) {
      lastError = error;
      console.error(`[mailer] percobaan ${attempt} gagal untuk ${input.meta.template}`, safeErrorMessage(error));
      if (attempt < 2) await sleep(600);
    }
  }

  const message = safeErrorMessage(lastError);
  await recordEmailLog(input, "FAILED", null, message);
  return { ok: false, status: "FAILED", error: message };
}

/**
 * Jadwalkan pengiriman setelah response selesai (`after()`), dengan fallback
 * fire-and-forget bila dipanggil di luar request scope.
 */
export function queueMail(input: MailInput): void {
  const run = () => {
    void sendMail(input).catch((error) => {
      console.error("[mailer] unexpected error", error);
    });
  };

  try {
    after(run);
  } catch {
    run();
  }
}

/** Apakah pengiriman nyata via SMTP aktif (bukan mode log). */
export function isSmtpActive(): boolean {
  return emailTransportActive;
}

/** Apakah SMTP sudah dikonfigurasi (terlepas dari mode). */
export function isEmailConfigured(): boolean {
  return emailConfigured;
}
