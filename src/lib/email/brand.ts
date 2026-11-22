import "server-only";

import { env } from "@/lib/env";
import { getStoreSettings } from "@/lib/settings";
import type { EmailBrand } from "./layout";

/**
 * Identitas toko untuk email. Diambil dari `store_settings` agar admin dapat
 * mengubah nama/email/telepon tanpa deploy ulang.
 */
export async function getEmailBrand(): Promise<EmailBrand> {
  const settings = await getStoreSettings();
  return {
    name: settings.store_name || env.NEXT_PUBLIC_STORE_NAME,
    email: settings.store_email || env.EMAIL_REPLY_TO || "hello@zmstore.id",
    phone: settings.store_phone || "",
    address: settings.store_address || "",
    appUrl: env.NEXT_PUBLIC_APP_URL.replace(/\/$/, ""),
    tagline: settings.store_tagline,
  };
}
