import "server-only";

import { hasMidtransConfig } from "@/lib/midtrans";
import { StoreSetting } from "@/models";

export interface StoreSettings {
  store_name: string;
  store_tagline: string;
  store_description: string;
  store_email: string;
  store_phone: string;
  store_address: string;
  instagram_url: string;
  facebook_url: string;
  tiktok_url: string;
  origin_district_id: string;
  origin_city_id: string;
  origin_label: string;
  default_courier: string;
  tax_enabled: string;
  tax_percent: string;
  shipping_enabled: string;
  payment_enabled: string;
  free_shipping_min: string;
  cod_enabled: string;
  enabled_payment_methods: string;
  seo_title: string;
  seo_description: string;
  maintenance_mode: string;
  require_email_verification: string;
  notify_admin_new_order: string;
}

export const DEFAULT_SETTINGS: StoreSettings = {
  store_name: "ZMSTORE",
  store_tagline: "Modern Fashion, Timeless Elegance",
  store_description:
    "ZMSTORE menghadirkan koleksi fashion modern dengan material pilihan dan desain yang abadi. Dibuat untuk kamu yang percaya bahwa gaya adalah bahasa.",
  store_email: "hello@zmstore.id",
  store_phone: "0812-3456-7890",
  store_address: "Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan 12110",
  instagram_url: "https://instagram.com",
  facebook_url: "https://facebook.com",
  tiktok_url: "https://tiktok.com",
  origin_district_id: "1507",
  origin_city_id: "152",
  origin_label: "Kebayoran Baru, Jakarta Selatan",
  default_courier: "jne",
  tax_enabled: "false",
  tax_percent: "11",
  shipping_enabled: "true",
  payment_enabled: "true",
  free_shipping_min: "750000",
  cod_enabled: "false",
  enabled_payment_methods: "",
  seo_title: "ZMSTORE — Modern Fashion Store",
  seo_description: "Koleksi fashion modern untuk wanita & pria. Pengiriman ke seluruh Indonesia.",
  maintenance_mode: "false",
  require_email_verification: "true",
  notify_admin_new_order: "true",
};

export async function getStoreSettings(): Promise<StoreSettings> {
  try {
    const rows = await StoreSetting.findAll();
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value ?? ""])) as Partial<StoreSettings>;
    return { ...DEFAULT_SETTINGS, ...map };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveStoreSettings(values: Partial<Record<keyof StoreSettings, string>>, group = "general") {
  for (const [key, value] of Object.entries(values)) {
    await StoreSetting.upsert({ key, value: value ?? "", group } as never);
  }
}

export async function getBankAccounts() {
  const settings = await getStoreSettings();
  const raw = (settings as unknown as Record<string, string>).bank_accounts;
  if (!raw) {
    return [
      { bank: "BCA", number: "1234567890", holder: "ZMSTORE" },
      { bank: "Mandiri", number: "0987654321", holder: "ZMSTORE" },
    ];
  }
  try {
    return JSON.parse(raw) as { bank: string; number: string; holder: string }[];
  } catch {
    return [];
  }
}

export function isMidtransReady() {
  return hasMidtransConfig();
}
