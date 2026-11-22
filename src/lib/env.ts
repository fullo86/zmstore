import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_STORE_NAME: z.string().default("ZMSTORE"),

  DB_HOST: z.string().default("127.0.0.1"),
  DB_PORT: z.coerce.number().default(3306),
  DB_NAME: z.string().default("ecommerce_db"),
  DB_USER: z.string().default("root"),
  DB_PASSWORD: z.string().default(""),

  AUTH_SECRET: z.string().min(32, "AUTH_SECRET minimal 32 karakter"),
  AUTH_URL: z.string().url().optional(),

  MIDTRANS_SERVER_KEY: z.string().optional().default(""),
  MIDTRANS_CLIENT_KEY: z.string().optional().default(""),
  MIDTRANS_IS_PRODUCTION: z.string().optional().default("false"),

  RAJAONGKIR_API_KEY: z.string().optional().default(""),
  RAJAONGKIR_BASE_URL: z.string().optional().default("https://rajaongkir.komerce.id/api/v1"),
  RAJAONGKIR_MOCK: z.string().optional().default("false"),

  CLOUDINARY_CLOUD_NAME: z.string().optional().default(""),
  CLOUDINARY_API_KEY: z.string().optional().default(""),
  CLOUDINARY_API_SECRET: z.string().optional().default(""),
  CRON_SECRET: z.string().optional().default(""),

  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).optional().default(587),
  SMTP_SECURE: z.string().optional().default("false"),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASSWORD: z.string().optional().default(""),
  EMAIL_FROM: z.string().optional().default("ZMSTORE <no-reply@zmstore.id>"),
  EMAIL_REPLY_TO: z.string().optional().default(""),
  EMAIL_DEV_MODE: z.enum(["log", "smtp"]).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("[env] Konfigurasi environment tidak valid:", parsed.error.flatten().fieldErrors);
  throw new Error("Environment variables tidak valid. Periksa .env Anda.");
}

export const env = parsed.data;

export const isProduction = env.NODE_ENV === "production";
export const midtransConfigured = Boolean(env.MIDTRANS_SERVER_KEY);
export const rajaongkirConfigured = Boolean(env.RAJAONGKIR_API_KEY);
export const rajaongkirMock = env.RAJAONGKIR_MOCK === "true";
export const cloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
);

/** SMTP dianggap siap bila host, user dan password tersedia. */
export const emailConfigured = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASSWORD);

/**
 * Default `log` di luar production supaya alur email tetap bisa diuji tanpa SMTP.
 * Di production default `smtp` agar email benar-benar dikirim saat konfigurasi lengkap.
 */
export const emailDevMode: "log" | "smtp" = env.EMAIL_DEV_MODE ?? (isProduction ? "smtp" : "log");

export const emailTransportActive = emailConfigured && emailDevMode === "smtp";
