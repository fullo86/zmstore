"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveProductAction, saveVariantAction, saveCategoryAction, saveBrandAction } from "@/actions/admin/catalog";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toNumber } from "@/lib/utils";

export interface ProductFormValues {
  id?: number;
  name: string;
  slug: string;
  sku: string;
  category_id: number | null;
  brand_id: number | null;
  short_description: string | null;
  description: string | null;
  price: number;
  sale_price: number | null;
  weight: number;
  stock: number;
  status: "draft" | "active" | "archived";
  is_featured: boolean;
  meta_title: string | null;
  meta_description: string | null;
  images: string;
}

export function ProductForm({
  product,
  categories,
  brands,
  redirectOnSuccess,
}: {
  product?: ProductFormValues;
  categories: { id: number; name: string }[];
  brands: { id: number; name: string }[];
  redirectOnSuccess?: string;
}) {
  const router = useRouter();
  const [state, action] = useActionState(saveProductAction, initialActionState);

  useEffect(() => {
    if (!state?.ok) return;
    router.refresh();
    if (redirectOnSuccess) router.push(redirectOnSuccess);
  }, [state, router, redirectOnSuccess]);

  return (
    <form action={action} className="space-y-5">
      {product?.id && <input type="hidden" name="id" value={product.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label>Nama produk</Label>
          <Input name="name" defaultValue={product?.name} required minLength={3} maxLength={190} className="mt-1.5" />
          <FieldError message={state?.errors?.name} />
        </div>
        <div>
          <Label>SKU</Label>
          <Input name="sku" defaultValue={product?.sku} required minLength={3} maxLength={80} className="mt-1.5" placeholder="LMR-DRS-001" />
          <FieldError message={state?.errors?.sku} />
        </div>
        <div>
          <Label>Slug (opsional)</Label>
          <Input name="slug" defaultValue={product?.slug} maxLength={220} className="mt-1.5" placeholder="otomatis dari nama" />
          <FieldError message={state?.errors?.slug} />
        </div>
        <div>
          <Label>Kategori</Label>
          <Select name="category_id" defaultValue={product?.category_id ? String(product.category_id) : ""} required className="mt-1.5">
            <option value="">Pilih kategori</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </Select>
          <FieldError message={state?.errors?.category_id} />
        </div>
        <div>
          <Label>Brand</Label>
          <Select name="brand_id" defaultValue={product?.brand_id ? String(product.brand_id) : ""} className="mt-1.5">
            <option value="">Tanpa brand</option>
            {brands.map((brand) => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
          </Select>
          <FieldError message={state?.errors?.brand_id} />
        </div>
        <div>
          <Label>Harga normal (Rp)</Label>
          <Input name="price" type="number" min={0} step={100} defaultValue={product?.price ?? 0} required className="mt-1.5" />
          <FieldError message={state?.errors?.price} />
        </div>
        <div>
          <Label>Harga sale (opsional)</Label>
          <Input name="sale_price" type="number" min={0} step={100} defaultValue={product?.sale_price ?? ""} className="mt-1.5" />
          <FieldError message={state?.errors?.sale_price} />
        </div>
        <div>
          <Label>Berat (gram)</Label>
          <Input name="weight" type="number" min={1} defaultValue={product?.weight ?? 500} required className="mt-1.5" />
          <FieldError message={state?.errors?.weight} />
        </div>
        <div>
          <Label>Stok total</Label>
          <Input name="stock" type="number" min={0} defaultValue={product?.stock ?? 0} required className="mt-1.5" />
          <FieldError message={state?.errors?.stock} />
        </div>
        <div>
          <Label>Status</Label>
          <Select name="status" defaultValue={product?.status ?? "active"} className="mt-1.5">
            <option value="active">Aktif</option>
            <option value="draft">Draft</option>
            <option value="archived">Arsip</option>
          </Select>
        </div>
        <div className="flex items-end">
          <label className="flex items-center gap-2 pb-3 text-sm">
            <input type="checkbox" name="is_featured" defaultChecked={product?.is_featured} value="true" className="size-4 accent-ink" />
            Produk unggulan (editor&apos;s pick)
          </label>
        </div>
      </div>

      <div>
        <Label>Deskripsi singkat</Label>
        <Textarea name="short_description" defaultValue={product?.short_description ?? ""} maxLength={500} className="mt-1.5" rows={2} />
        <FieldError message={state?.errors?.short_description} />
      </div>
      <div>
        <Label>Deskripsi lengkap</Label>
        <Textarea name="description" defaultValue={product?.description ?? ""} maxLength={20000} className="mt-1.5" rows={6} />
        <FieldError message={state?.errors?.description} />
      </div>
      <div>
        <Label>URL gambar (satu per baris)</Label>
        <Textarea
          name="images"
          defaultValue={product?.images ?? ""}
          className="mt-1.5 font-mono text-xs"
          rows={4}
          placeholder={"https://contoh.com/gambar-1.jpg\nhttps://contoh.com/gambar-2.jpg"}
        />
        <p className="mt-1 text-[0.65rem] text-muted">Gambar pertama menjadi gambar utama. Gunakan URL Cloudinary/Unsplash yang valid.</p>
        <FieldError message={state?.errors?.images} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label>Meta title</Label>
          <Input name="meta_title" defaultValue={product?.meta_title ?? ""} maxLength={190} className="mt-1.5" />
        </div>
        <div>
          <Label>Meta description</Label>
          <Input name="meta_description" defaultValue={product?.meta_description ?? ""} maxLength={320} className="mt-1.5" />
        </div>
      </div>

      <SubmitButton pendingText="Menyimpan produk…">{product?.id ? "Simpan Perubahan" : "Buat Produk"}</SubmitButton>
    </form>
  );
}

export interface VariantFormValues {
  id: number;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  sku: string;
  price: number | null;
  stock: number;
  label: string;
}

export function VariantForm({
  productId,
  variant,
  onDone,
}: {
  productId: number;
  variant?: VariantFormValues;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [state, action] = useActionState(saveVariantAction, initialActionState);

  useEffect(() => {
    if (state?.ok) {
      router.refresh();
      onDone?.();
    }
  }, [state, router, onDone]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="product_id" value={productId} />
      {variant && <input type="hidden" name="id" value={variant.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Ukuran</Label>
          <Input name="size" defaultValue={variant?.size ?? ""} className="mt-1.5" placeholder="M / L / 40" />
        </div>
        <div>
          <Label>Warna</Label>
          <Input name="color" defaultValue={variant?.color ?? ""} className="mt-1.5" placeholder="Ivory" />
        </div>
        <div>
          <Label>Hex warna</Label>
          <Input name="color_hex" type="color" defaultValue={variant?.color_hex ?? "#efe7db"} className="mt-1.5 h-11 w-full p-1" />
        </div>
        <div>
          <Label>SKU varian</Label>
          <Input name="sku" defaultValue={variant?.sku ?? ""} required className="mt-1.5" />
        </div>
        <div>
          <Label>Harga khusus (opsional)</Label>
          <Input name="price" type="number" min={0} step={100} defaultValue={variant?.price ?? ""} className="mt-1.5" />
        </div>
        <div>
          <Label>Stok</Label>
          <Input name="stock" type="number" min={0} defaultValue={variant?.stock ?? 0} required className="mt-1.5" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <SubmitButton size="sm" pendingText="Menyimpan…">{variant ? "Simpan Varian" : "Tambah Varian"}</SubmitButton>
        {onDone && <button type="button" onClick={onDone} className="text-xs text-muted underline">Batal</button>}
      </div>
    </form>
  );
}

export interface CategoryFormValues {
  id?: number;
  name: string;
  slug: string;
  parent_id: number | null;
  image: string | null;
  description: string | null;
  display_order: number;
  is_active: boolean;
}

export function CategoryForm({
  category,
  parents,
  onDone,
}: {
  category?: CategoryFormValues;
  parents: { id: number; name: string }[];
  onDone?: () => void;
}) {
  const router = useRouter();
  const [state, action] = useActionState(saveCategoryAction, initialActionState);

  useEffect(() => {
    if (state?.ok) {
      router.refresh();
      onDone?.();
    }
  }, [state, router, onDone]);

  return (
    <form action={action} className="space-y-4">
      {category?.id && <input type="hidden" name="id" value={category.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Nama kategori</Label>
          <Input name="name" defaultValue={category?.name} required className="mt-1.5" />
          <FieldError message={state?.errors?.name} />
        </div>
        <div>
          <Label>Slug (opsional)</Label>
          <Input name="slug" defaultValue={category?.slug} className="mt-1.5" />
        </div>
        <div>
          <Label>Induk kategori</Label>
          <Select name="parent_id" defaultValue={category?.parent_id ? String(category.parent_id) : ""} className="mt-1.5">
            <option value="">Kategori utama</option>
            {parents.filter((parent) => parent.id !== category?.id).map((parent) => (
              <option key={parent.id} value={parent.id}>{parent.name}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Urutan tampil</Label>
          <Input name="display_order" type="number" min={0} defaultValue={category?.display_order ?? 0} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>URL gambar</Label>
          <Input name="image" type="url" defaultValue={category?.image ?? ""} className="mt-1.5" placeholder="https://…" />
          <FieldError message={state?.errors?.image} />
        </div>
        <div className="sm:col-span-2">
          <Label>Deskripsi</Label>
          <Textarea name="description" defaultValue={category?.description ?? ""} className="mt-1.5" rows={2} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={category?.is_active ?? true} value="true" className="size-4 accent-ink" /> Aktif
      </label>
      <div className="flex items-center gap-2">
        <SubmitButton size="sm" pendingText="Menyimpan…">{category?.id ? "Simpan" : "Tambah Kategori"}</SubmitButton>
        {onDone && <button type="button" onClick={onDone} className="text-xs text-muted underline">Batal</button>}
      </div>
    </form>
  );
}

export interface BrandFormValues {
  id?: number;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  is_active: boolean;
}

export function BrandForm({ brand, onDone }: { brand?: BrandFormValues; onDone?: () => void }) {
  const router = useRouter();
  const [state, action] = useActionState(saveBrandAction, initialActionState);

  useEffect(() => {
    if (state?.ok) {
      router.refresh();
      onDone?.();
    }
  }, [state, router, onDone]);

  return (
    <form action={action} className="space-y-4">
      {brand?.id && <input type="hidden" name="id" value={brand.id} />}
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Nama brand</Label>
          <Input name="name" defaultValue={brand?.name} required className="mt-1.5" />
          <FieldError message={state?.errors?.name} />
        </div>
        <div>
          <Label>Slug (opsional)</Label>
          <Input name="slug" defaultValue={brand?.slug} className="mt-1.5" />
        </div>
        <div className="sm:col-span-2">
          <Label>URL logo</Label>
          <Input name="logo" type="url" defaultValue={brand?.logo ?? ""} className="mt-1.5" />
          <FieldError message={state?.errors?.logo} />
        </div>
        <div className="sm:col-span-2">
          <Label>Deskripsi</Label>
          <Textarea name="description" defaultValue={brand?.description ?? ""} className="mt-1.5" rows={2} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="is_active" defaultChecked={brand?.is_active ?? true} value="true" className="size-4 accent-ink" /> Aktif
      </label>
      <div className="flex items-center gap-2">
        <SubmitButton size="sm" pendingText="Menyimpan…">{brand?.id ? "Simpan" : "Tambah Brand"}</SubmitButton>
        {onDone && <button type="button" onClick={onDone} className="text-xs text-muted underline">Batal</button>}
      </div>
    </form>
  );
}

export { toNumber };
