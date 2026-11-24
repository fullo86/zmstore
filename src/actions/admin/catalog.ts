"use server";

import { revalidatePath } from "next/cache";
import { Op } from "sequelize";
import { sequelize, Product, ProductImage, ProductVariant, Category, Brand, OrderItem } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { productSchema, categorySchema, brandSchema, formatZodError, formDataToObject } from "@/lib/validations";
import { MAX_PRODUCT_IMAGES } from "@/lib/image-path";
import {
  collectImageEntries,
  deleteImage,
  hasImageUploader,
  isSafeImageSource,
  saveImage,
} from "@/lib/upload";
import { slugify, toNumber } from "@/lib/utils";
import type { ActionState } from "@/actions/types";

function parseImages(raw: unknown): string[] {
  if (typeof raw !== "string") return [];
  return raw
    .split(/[\n,]+/)
    .map((value) => value.trim())
    .filter((value) => value.length > 3)
    .slice(0, 10);
}

function imageErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Gagal menyimpan gambar.";
}

async function uniqueSlug(model: unknown, base: string, excludeId?: number) {
  let slug = base;
  let suffix = 1;
  while (true) {
    const where: Record<string, unknown> = { slug };
    if (excludeId) where.id = { [Op.ne]: excludeId };
    const exists = await (model as { findOne: (options: unknown) => Promise<unknown> }).findOne({ where, attributes: ["id"] });
    if (!exists) return slug;
    slug = `${base}-${suffix++}`;
  }
}

// ------------------------------------------------------------------ Produk

export async function saveProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("products.create");
  const idRaw = formData.get("id");
  const id = idRaw ? Number(idRaw) : null;
  if (id) await requireAdmin("products.update");

  const parsed = productSchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  const uploader = hasImageUploader(formData, "images");
  const imageEntries = uploader ? collectImageEntries(formData, "images") : [];
  if (imageEntries.length > MAX_PRODUCT_IMAGES) {
    return { ok: false, errors: { images: `Maksimal ${MAX_PRODUCT_IMAGES} gambar per produk.` } };
  }
  if (imageEntries.some((entry) => entry.kind === "existing" && !isSafeImageSource(entry.value))) {
    return { ok: false, errors: { images: "Gambar tidak valid. Gunakan file atau URL https." } };
  }

  const slug = await uniqueSlug(Product, data.slug ? slugify(data.slug) : slugify(data.name), id ?? undefined);
  const legacyImages = uploader ? [] : parseImages(data.images);
  const uploaded: string[] = [];
  let committed = false;

  try {
    const images: string[] = [...legacyImages];
    if (uploader) {
      images.length = 0;
      for (const entry of imageEntries) {
        if (entry.kind === "existing") {
          images.push(entry.value);
        } else {
          const savedPath = await saveImage(entry.file, "products");
          uploaded.push(savedPath);
          images.push(savedPath);
        }
      }
    }

    const previousImages = id
      ? await ProductImage.findAll({ where: { product_id: id }, attributes: ["url"] })
      : [];

    const product = await sequelize.transaction(async (t) => {
      const payload = {
        name: data.name,
        slug,
        sku: data.sku.toUpperCase(),
        category_id: data.category_id,
        brand_id: data.brand_id ?? null,
        short_description: data.short_description || null,
        description: data.description || null,
        price: data.price,
        sale_price: data.sale_price ? toNumber(data.sale_price) : null,
        weight: data.weight,
        stock: data.stock,
        status: data.status,
        is_featured: Boolean(data.is_featured),
        meta_title: data.meta_title || null,
        meta_description: data.meta_description || null,
      };

      let record: Product;
      if (id) {
        const existing = await Product.findByPk(id, { transaction: t, lock: t.LOCK.UPDATE });
        if (!existing) throw new Error("Produk tidak ditemukan.");
        await existing.update(payload, { transaction: t });
        record = existing;
      } else {
        record = await Product.create(payload, { transaction: t });
      }

      if (images.length || uploader) {
        await ProductImage.destroy({ where: { product_id: record.id }, transaction: t });
        if (images.length) {
          await ProductImage.bulkCreate(
            images.map((url, index) => ({
              product_id: record.id,
              url,
              alt: `${data.name} ${index + 1}`,
              sort_order: index,
              is_primary: index === 0,
            })),
            { transaction: t },
          );
        }
      }

      return record;
    });

    committed = true;

    const retained = new Set(images);
    await Promise.all(previousImages.filter((image) => !retained.has(image.url)).map((image) => deleteImage(image.url)));

    await logActivity({
      user,
      action: id ? "product.update" : "product.create",
      subjectType: "product",
      subjectId: product.id,
      description: `${id ? "Memperbarui" : "Menambahkan"} produk ${product.name}`,
    });

    revalidatePath("/admin/products");
    revalidatePath("/shop");
    revalidatePath(`/product/${product.slug}`);
    return { ok: true, message: id ? "Produk berhasil diperbarui." : "Produk berhasil dibuat." };
  } catch (error) {
    if (!committed) await Promise.all(uploaded.map((imagePath) => deleteImage(imagePath)));
    const message = error instanceof Error ? error.message : "Gagal menyimpan produk.";
    return { ok: false, message };
  }
}

export async function toggleProductStatusAction(id: number) {
  const user = await requireAdmin("products.update");
  const product = await Product.findByPk(id);
  if (!product) return { ok: false, message: "Produk tidak ditemukan." };
  const next = product.status === "active" ? "draft" : "active";
  await product.update({ status: next });
  await logActivity({
    user,
    action: "product.status",
    subjectType: "product",
    subjectId: product.id,
    description: `Mengubah status ${product.name} menjadi ${next}`,
  });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true, message: next === "active" ? "Produk diaktifkan." : "Produk dinonaktifkan (draft)." };
}

export async function deleteProductAction(id: number) {
  const user = await requireAdmin("products.delete");
  const product = await Product.findByPk(id);
  if (!product) return { ok: false, message: "Produk tidak ditemukan." };

  const used = await OrderItem.count({ where: { product_id: id } });
  if (used > 0) {
    await product.update({ status: "archived" });
    await logActivity({ user, action: "product.archive", subjectType: "product", subjectId: id, description: `Mengarsipkan ${product.name} karena memiliki riwayat pesanan.` });
    revalidatePath("/admin/products");
    revalidatePath("/shop");
    return { ok: true, message: "Produk memiliki riwayat pesanan, sehingga diarsipkan (bukan dihapus)." };
  }

  const images = await ProductImage.findAll({ where: { product_id: id }, attributes: ["url"] });

  await sequelize.transaction(async (t) => {
    await ProductImage.destroy({ where: { product_id: id }, transaction: t });
    await ProductVariant.destroy({ where: { product_id: id }, transaction: t });
    await product.destroy({ transaction: t });
  });

  await Promise.all(images.map((image) => deleteImage(image.url)));
  await logActivity({ user, action: "product.delete", subjectType: "product", subjectId: id, description: `Menghapus produk ${product.name}` });
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true, message: "Produk dihapus." };
}

export async function saveVariantAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("products.update");
  const productId = Number(formData.get("product_id"));
  const id = formData.get("id") ? Number(formData.get("id")) : null;
  const size = String(formData.get("size") ?? "").trim() || null;
  const color = String(formData.get("color") ?? "").trim() || null;
  const colorHex = String(formData.get("color_hex") ?? "").trim() || null;
  const sku = String(formData.get("sku") ?? "").trim();
  const priceRaw = String(formData.get("price") ?? "").trim();
  const stock = Number(formData.get("stock") ?? 0);

  if (!productId) return { ok: false, message: "Produk tidak valid." };
  if (!size && !color) return { ok: false, message: "Isi minimal ukuran atau warna." };
  if (!sku) return { ok: false, message: "SKU varian wajib diisi." };
  if (!Number.isFinite(stock) || stock < 0) return { ok: false, message: "Stok tidak valid." };

  const product = await Product.findByPk(productId);
  if (!product) return { ok: false, message: "Produk tidak ditemukan." };

  const label = [color, size].filter(Boolean).join(" / ") || "Varian";
  try {
    if (id) {
      const variant = await ProductVariant.findByPk(id);
      if (!variant || variant.product_id !== productId) return { ok: false, message: "Varian tidak ditemukan." };
      await variant.update({
        size, color, color_hex: colorHex, sku: sku.toUpperCase(),
        price: priceRaw ? toNumber(priceRaw) : null, stock, is_active: true,
      });
    } else {
      await ProductVariant.create({
        product_id: productId, size, color, color_hex: colorHex, sku: sku.toUpperCase(),
        price: priceRaw ? toNumber(priceRaw) : null, stock, is_active: true,
      });
    }
    await logActivity({ user, action: id ? "variant.update" : "variant.create", subjectType: "product", subjectId: productId, description: `${id ? "Memperbarui" : "Menambah"} varian ${product.name} (${label})` });
    revalidatePath(`/admin/products/${productId}`);
    revalidatePath(`/product/${product.slug}`);
    return { ok: true, message: "Varian disimpan." };
  } catch (error) {
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan varian." };
  }
}

export async function deleteVariantAction(id: number, productId: number) {
  const user = await requireAdmin("products.update");
  const variant = await ProductVariant.findByPk(id);
  if (!variant || variant.product_id !== productId) return { ok: false, message: "Varian tidak ditemukan." };
  await variant.destroy();
  await logActivity({ user, action: "variant.delete", subjectType: "product", subjectId: productId, description: `Menghapus varian ${variant.label}` });
  revalidatePath(`/admin/products/${productId}`);
  return { ok: true, message: "Varian dihapus." };
}

// ------------------------------------------------------------------ Kategori

export async function saveCategoryAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("categories.manage");
  const id = formData.get("id") ? Number(formData.get("id")) : null;

  const raw = formDataToObject(formData);
  const uploader = hasImageUploader(formData, "image");
  const imageEntries = uploader ? collectImageEntries(formData, "image") : [];
  if (imageEntries.length > 1) {
    return { ok: false, errors: { image: "Maksimal 1 gambar." } };
  }
  const existingImageEntry = imageEntries.find((entry) => entry.kind === "existing");
  const fileImageEntry = imageEntries.find((entry) => entry.kind === "file");
  if (existingImageEntry?.kind === "existing" && !isSafeImageSource(existingImageEntry.value)) {
    return { ok: false, errors: { image: "Gambar tidak valid. Gunakan file atau URL https." } };
  }

  const legacyImage = typeof raw.image === "string" ? raw.image : "";
  raw.image = existingImageEntry?.kind === "existing"
    ? existingImageEntry.value
    : fileImageEntry?.kind === "file"
      ? "/uploads/categories/pending.png"
      : legacyImage;

  const parsed = categorySchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  let uploaded: string | null = null;
  if (fileImageEntry?.kind === "file") {
    try {
      uploaded = await saveImage(fileImageEntry.file, "categories");
    } catch (error) {
      return { ok: false, errors: { image: imageErrorMessage(error) } };
    }
  }

  const slug = await uniqueSlug(Category, data.slug ? slugify(data.slug) : slugify(data.name), id ?? undefined);
  const payload = {
    name: data.name,
    slug,
    parent_id: data.parent_id ? Number(data.parent_id) : null,
    image: uploaded ?? (data.image || null),
    description: data.description || null,
    display_order: data.display_order,
    is_active: Boolean(data.is_active),
  };

  let saved = false;
  try {
    if (id) {
      const category = await Category.findByPk(id);
      if (!category) {
        if (uploaded) await deleteImage(uploaded);
        return { ok: false, message: "Kategori tidak ditemukan." };
      }
      if (payload.parent_id === id) {
        if (uploaded) await deleteImage(uploaded);
        return { ok: false, message: "Kategori tidak dapat menjadi induk dirinya sendiri." };
      }
      const previousImage = category.image;
      await category.update(payload);
      saved = true;
      if (previousImage && previousImage !== payload.image) await deleteImage(previousImage);
    } else {
      await Category.create(payload);
      saved = true;
    }
    await logActivity({ user, action: id ? "category.update" : "category.create", subjectType: "category", subjectId: id, description: `${id ? "Memperbarui" : "Menambah"} kategori ${data.name}` });
    revalidatePath("/admin/categories");
    revalidatePath("/shop");
    return { ok: true, message: `Kategori ${id ? "diperbarui" : "dibuat"}.` };
  } catch (error) {
    if (!saved && uploaded) await deleteImage(uploaded);
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan kategori." };
  }
}

export async function deleteCategoryAction(id: number) {
  const user = await requireAdmin("categories.manage");
  const category = await Category.findByPk(id);
  if (!category) return { ok: false, message: "Kategori tidak ditemukan." };
  const products = await Product.count({ where: { category_id: id } });
  if (products > 0) return { ok: false, message: `Kategori masih memiliki ${products} produk. Pindahkan produk terlebih dahulu.` };
  const image = category.image;
  await category.destroy();
  await deleteImage(image);
  await logActivity({ user, action: "category.delete", subjectType: "category", subjectId: id, description: `Menghapus kategori ${category.name}` });
  revalidatePath("/admin/categories");
  return { ok: true, message: "Kategori dihapus." };
}

// ------------------------------------------------------------------ Brand

export async function saveBrandAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("brands.manage");
  const id = formData.get("id") ? Number(formData.get("id")) : null;

  const raw = formDataToObject(formData);
  const uploader = hasImageUploader(formData, "logo");
  const logoEntries = uploader ? collectImageEntries(formData, "logo") : [];
  if (logoEntries.length > 1) {
    return { ok: false, errors: { logo: "Maksimal 1 logo." } };
  }
  const existingLogoEntry = logoEntries.find((entry) => entry.kind === "existing");
  const fileLogoEntry = logoEntries.find((entry) => entry.kind === "file");
  if (existingLogoEntry?.kind === "existing" && !isSafeImageSource(existingLogoEntry.value)) {
    return { ok: false, errors: { logo: "Gambar tidak valid. Gunakan file atau URL https." } };
  }

  const legacyLogo = typeof raw.logo === "string" ? raw.logo : "";
  raw.logo = existingLogoEntry?.kind === "existing"
    ? existingLogoEntry.value
    : fileLogoEntry?.kind === "file"
      ? "/uploads/brands/pending.png"
      : legacyLogo;

  const parsed = brandSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  let uploaded: string | null = null;
  if (fileLogoEntry?.kind === "file") {
    try {
      uploaded = await saveImage(fileLogoEntry.file, "brands");
    } catch (error) {
      return { ok: false, errors: { logo: imageErrorMessage(error) } };
    }
  }

  const slug = await uniqueSlug(Brand, data.slug ? slugify(data.slug) : slugify(data.name), id ?? undefined);
  const payload = {
    name: data.name,
    slug,
    logo: uploaded ?? (data.logo || null),
    description: data.description || null,
    is_active: Boolean(data.is_active),
  };

  let saved = false;
  try {
    if (id) {
      const brand = await Brand.findByPk(id);
      if (!brand) {
        if (uploaded) await deleteImage(uploaded);
        return { ok: false, message: "Brand tidak ditemukan." };
      }
      const previousLogo = brand.logo;
      await brand.update(payload);
      saved = true;
      if (previousLogo && previousLogo !== payload.logo) await deleteImage(previousLogo);
    } else {
      await Brand.create(payload);
      saved = true;
    }
    await logActivity({ user, action: id ? "brand.update" : "brand.create", subjectType: "brand", subjectId: id, description: `${id ? "Memperbarui" : "Menambah"} brand ${data.name}` });
    revalidatePath("/admin/brands");
    return { ok: true, message: `Brand ${id ? "diperbarui" : "dibuat"}.` };
  } catch (error) {
    if (!saved && uploaded) await deleteImage(uploaded);
    return { ok: false, message: error instanceof Error ? error.message : "Gagal menyimpan brand." };
  }
}

export async function deleteBrandAction(id: number) {
  const user = await requireAdmin("brands.manage");
  const brand = await Brand.findByPk(id);
  if (!brand) return { ok: false, message: "Brand tidak ditemukan." };
  const products = await Product.count({ where: { brand_id: id } });
  if (products > 0) return { ok: false, message: `Brand masih terkait ${products} produk.` };
  const logo = brand.logo;
  await brand.destroy();
  await deleteImage(logo);
  await logActivity({ user, action: "brand.delete", subjectType: "brand", subjectId: id, description: `Menghapus brand ${brand.name}` });
  revalidatePath("/admin/brands");
  return { ok: true, message: "Brand dihapus." };
}
