import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  if (!Number.isFinite(n)) return "Rp 0";
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
}

export function formatNumber(value: number | string | null | undefined): string {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n.toLocaleString("id-ID") : "0";
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "long", year: "numeric", timeZone: "Asia/Jakarta",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta",
  }).format(new Date(date));
}

export function toDateTimeLocal(date: Date | string | null | undefined): string {
  if (!date) return "";
  const d = new Date(date);
  const offset = d.getTime() - d.getTimezoneOffset() * 60000;
  return new Date(offset).toISOString().slice(0, 16);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "")
    .slice(0, 200);
}

export function generateOrderNumber(): string {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `LMR-${date}-${random}`;
}

export function generateToken(length = 32): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("").slice(0, length);
}

export function toNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

export function parseIntSafe(value: string | null | undefined, fallback: number): number {
  const n = Number.parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export function truncate(text: string | null | undefined, length = 100): string {
  if (!text) return "";
  return text.length > length ? `${text.slice(0, length)}…` : text;
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING: "Menunggu Pembayaran",
  PROCESSING: "Diproses",
  PACKED: "Dikemas",
  SHIPPED: "Dikirim",
  DELIVERED: "Terkirim",
  COMPLETED: "Selesai",
  CANCELLED: "Dibatalkan",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: "Belum Dibayar",
  PENDING: "Menunggu Pembayaran",
  PAID: "Dibayar",
  FAILED: "Gagal",
  EXPIRED: "Kedaluwarsa",
  CANCELLED: "Dibatalkan",
  REFUNDED: "Dikembalikan",
};

export const SHIPMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: "Menunggu Pickup",
  PICKED_UP: "Dijemput Kurir",
  IN_TRANSIT: "Dalam Perjalanan",
  DELIVERED: "Terkirim",
  FAILED: "Gagal Kirim",
};

export const COURIERS: { code: string; name: string; color: string }[] = [
  { code: "jne", name: "JNE", color: "#c8102e" },
  { code: "jnt", name: "J&T Express", color: "#e2231a" },
  { code: "sicepat", name: "SiCepat", color: "#e4002b" },
  { code: "anteraja", name: "AnterAja", color: "#ed1c24" },
  { code: "pos", name: "POS Indonesia", color: "#ff7a00" },
  { code: "tiki", name: "TIKI", color: "#0055a5" },
  { code: "ninja", name: "Ninja Xpress", color: "#ed1c24" },
  { code: "lion", name: "Lion Parcel", color: "#f5a623" },
];

export function courierName(code: string | null | undefined): string {
  return COURIERS.find((c) => c.code === code)?.name || (code ? code.toUpperCase() : "-");
}

export function buildWhatsAppLink(phone: string, message: string): string {
  const clean = phone.replace(/\D/g, "").replace(/^0/, "62");
  return `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
}

export function humanFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
