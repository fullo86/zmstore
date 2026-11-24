import { z } from "zod";
import { isSafeImageSource } from "@/lib/image-path";

const email = z.string().trim().toLowerCase().email("Format email tidak valid").max(190);
const phone = z.string().trim().min(8, "Nomor telepon minimal 8 digit").max(20).regex(/^[0-9+\-\s()]+$/, "Nomor telepon tidak valid");
const password = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(72, "Password maksimal 72 karakter")
  .regex(/[A-Za-z]/, "Password harus mengandung huruf")
  .regex(/[0-9]/, "Password harus mengandung angka");

/**
 * Accepts images stored locally ("/uploads/...") or absolute https URLs.
 * External links from the existing seed/Cloudinary data stay valid.
 */
const imageSource = z
  .string()
  .trim()
  .refine((value) => isSafeImageSource(value), "Gambar harus berupa path /uploads/... atau URL https yang valid");

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  email,
  phone: phone.optional().or(z.literal("")),
  password,
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Konfirmasi password tidak sama",
  path: ["confirm_password"],
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password wajib diisi"),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  token: z.string().min(20),
  password,
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Konfirmasi password tidak sama", path: ["confirm_password"],
});

export const changePasswordSchema = z.object({
  current_password: z.string().min(1, "Password saat ini wajib diisi"),
  password,
  confirm_password: z.string(),
}).refine((d) => d.password === d.confirm_password, {
  message: "Konfirmasi password tidak sama", path: ["confirm_password"],
});

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: phone.optional().or(z.literal("")),
  avatar: z.string().url().optional().or(z.literal("")),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Label wajib diisi").max(60),
  recipient_name: z.string().trim().min(2, "Nama penerima wajib diisi").max(120),
  phone,
  province_name: z.string().trim().max(120).optional().or(z.literal("")),
  city_name: z.string().trim().max(120).optional().or(z.literal("")),
  district_id: z.string().trim().max(30).optional().or(z.literal("")),
  district_name: z.string().trim().max(120).optional().or(z.literal("")),
  postal_code: z.string().trim().max(10).optional().or(z.literal("")),
  address: z.string().trim().min(10, "Alamat lengkap minimal 10 karakter").max(1000),
  is_default: z.coerce.boolean().optional().default(false),
});

export const checkoutSchema = z.object({
  recipient_name: z.string().trim().min(2, "Nama penerima wajib diisi").max(120),
  email,
  phone,
  province_name: z.string().trim().max(120).optional().or(z.literal("")),
  city_name: z.string().trim().max(120).optional().or(z.literal("")),
  district_id: z.string().trim().max(30).optional().or(z.literal("")),
  district_name: z.string().trim().max(120).optional().or(z.literal("")),
  postal_code: z.string().trim().max(10).optional().or(z.literal("")),
  address: z.string().trim().min(10, "Alamat lengkap minimal 10 karakter").max(1000),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  shipping_method: z.enum(["courier", "pickup"]).default("courier"),
  courier: z.string().max(30).optional().or(z.literal("")),
  service: z.string().max(80).optional().or(z.literal("")),
  payment_method: z.string().max(40),
  coupon_code: z.string().trim().max(50).optional().or(z.literal("")),
  save_address: z.coerce.boolean().optional().default(false),
});

export const productSchema = z.object({
  name: z.string().trim().min(3, "Nama produk minimal 3 karakter").max(190),
  slug: z.string().trim().max(220).optional().or(z.literal("")),
  sku: z.string().trim().min(3, "SKU minimal 3 karakter").max(80),
  category_id: z.coerce.number().int().positive("Pilih kategori"),
  brand_id: z.coerce.number().int().positive().optional().nullable(),
  short_description: z.string().trim().max(500).optional().or(z.literal("")),
  description: z.string().trim().max(20000).optional().or(z.literal("")),
  price: z.coerce.number().min(0, "Harga tidak valid").max(999_999_999_999),
  sale_price: z.string().optional().or(z.literal("")),
  weight: z.coerce.number().int().min(1, "Berat minimal 1 gram").max(100_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  status: z.enum(["draft", "active", "archived"]).default("active"),
  is_featured: z.coerce.boolean().optional().default(false),
  meta_title: z.string().trim().max(190).optional().or(z.literal("")),
  meta_description: z.string().trim().max(320).optional().or(z.literal("")),
  images: z.string().optional().or(z.literal("")),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(150).optional().or(z.literal("")),
  parent_id: z.string().optional().or(z.literal("")),
  image: imageSource.optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.coerce.boolean().optional().default(true),
});

export const brandSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string().trim().max(150).optional().or(z.literal("")),
  logo: imageSource.optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  is_active: z.coerce.boolean().optional().default(true),
});

export const couponSchema = z.object({
  code: z.string().trim().min(2).max(50).transform((v) => v.toUpperCase()),
  description: z.string().trim().max(255).optional().or(z.literal("")),
  discount_type: z.enum(["percentage", "fixed"]),
  value: z.coerce.number().positive("Nilai diskon wajib diisi"),
  min_purchase: z.coerce.number().min(0).default(0),
  max_discount: z.string().optional().or(z.literal("")),
  usage_limit: z.string().optional().or(z.literal("")),
  per_customer_limit: z.coerce.number().int().min(1).default(1),
  starts_at: z.string().optional().or(z.literal("")),
  expires_at: z.string().optional().or(z.literal("")),
  is_active: z.coerce.boolean().optional().default(true),
}).refine((d) => d.discount_type !== "percentage" || d.value <= 100, {
  message: "Diskon persentase maksimal 100", path: ["value"],
});

export const bannerSchema = z.object({
  title: z.string().trim().min(2).max(190),
  subtitle: z.string().trim().max(255).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  image: imageSource,
  mobile_image: imageSource.optional().or(z.literal("")),
  cta_text: z.string().trim().max(60).optional().or(z.literal("")),
  cta_url: z.string().trim().max(500).optional().or(z.literal("")),
  badge: z.string().trim().max(60).optional().or(z.literal("")),
  position: z.enum(["hero", "promo", "popup"]).default("hero"),
  background_color: z.string().trim().max(20).optional().or(z.literal("")),
  display_order: z.coerce.number().int().min(0).default(0),
  is_active: z.coerce.boolean().optional().default(true),
});

export const staffSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email,
  phone: phone.optional().or(z.literal("")),
  role_id: z.coerce.number().int().positive(),
  status: z.enum(["active", "inactive", "banned"]).default("active"),
  password: z.string().optional().or(z.literal("")),
});

export const reviewSchema = z.object({
  product_id: z.coerce.number().int().positive(),
  order_item_id: z.coerce.number().int().positive(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(150).optional().or(z.literal("")),
  comment: z.string().trim().min(5, "Ulasan minimal 5 karakter").max(2000),
});

export const inventorySchema = z.object({
  product_id: z.coerce.number().int().positive(),
  variant_id: z.string().optional().or(z.literal("")),
  type: z.enum(["in", "out", "adjustment"]),
  quantity: z.coerce.number().int().positive("Jumlah harus lebih dari 0"),
  note: z.string().trim().max(255).optional().or(z.literal("")),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED", "COMPLETED", "CANCELLED"]),
  note: z.string().trim().max(255).optional().or(z.literal("")),
  tracking_number: z.string().trim().max(100).optional().or(z.literal("")),
  courier: z.string().trim().max(30).optional().or(z.literal("")),
});

export const newsletterSchema = z.object({ email });

export const settingsSchema = z.object({
  store_name: z.string().trim().min(1).max(120),
  store_tagline: z.string().trim().max(200).optional().or(z.literal("")),
  store_description: z.string().trim().max(2000).optional().or(z.literal("")),
  store_email: email,
  store_phone: z.string().trim().max(30).optional().or(z.literal("")),
  store_address: z.string().trim().max(500).optional().or(z.literal("")),
  instagram_url: z.string().trim().max(300).optional().or(z.literal("")),
  facebook_url: z.string().trim().max(300).optional().or(z.literal("")),
  tiktok_url: z.string().trim().max(300).optional().or(z.literal("")),
  origin_district_id: z.string().trim().max(30).optional().or(z.literal("")),
  origin_label: z.string().trim().max(200).optional().or(z.literal("")),
  default_courier: z.string().trim().max(30).optional().or(z.literal("")),
  tax_enabled: z.enum(["true", "false"]).default("false"),
  tax_percent: z.coerce.number().min(0).max(100).default(11),
  free_shipping_min: z.coerce.number().min(0).default(0),
  enabled_payment_methods: z.string().trim().max(1000).optional().or(z.literal("")),
  seo_title: z.string().trim().max(190).optional().or(z.literal("")),
  seo_description: z.string().trim().max(500).optional().or(z.literal("")),
});

export function formatZodError(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export function formDataToObject(formData: FormData): Record<string, unknown> {
  const raw: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (value instanceof File) continue;
    if (key.endsWith("[]")) {
      const k = key.slice(0, -2);
      raw[k] = [...((raw[k] as string[]) ?? []), value];
    } else {
      raw[key] = value;
    }
  }
  return raw;
}
