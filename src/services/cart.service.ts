import "server-only";

import { cookies } from "next/headers";
import { Op } from "sequelize";
import { Cart, CartItem, Product, ProductImage, ProductVariant, Wishlist, WishlistItem } from "@/models";
import { getCurrentUser } from "@/lib/auth";
import { toNumber } from "@/lib/utils";

export const GUEST_CART_COOKIE = "zms_cart";
export const LEGACY_GUEST_CART_COOKIE = "lmr_cart";
const MAX_QTY = 20;

interface GuestLine {
  p: number;
  v: number | null;
  q: number;
}

export interface CartLine {
  key: string;
  productId: number;
  variantId: number | null;
  name: string;
  slug: string;
  image: string | null;
  variantLabel: string | null;
  unitPrice: number;
  comparePrice: number | null;
  quantity: number;
  stock: number;
  weight: number;
  maxQty: number;
  lineTotal: number;
}

export interface CartResult {
  lines: CartLine[];
  subtotal: number;
  weight: number;
  itemCount: number;
}

export async function readGuestCart(): Promise<GuestLine[]> {
  const store = await cookies();
  const raw = store.get(GUEST_CART_COOKIE)?.value ?? store.get(LEGACY_GUEST_CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(decodeURIComponent(raw));
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({ p: Number(item.p), v: item.v ? Number(item.v) : null, q: Math.max(1, Number(item.q) || 1) }))
      .filter((item) => Number.isFinite(item.p) && item.p > 0)
      .slice(0, 30);
  } catch {
    return [];
  }
}

async function writeGuestCart(lines: GuestLine[]) {
  const store = await cookies();
  if (!lines.length) {
    store.delete(GUEST_CART_COOKIE);
    store.delete(LEGACY_GUEST_CART_COOKIE);
    return;
  }
  store.set(GUEST_CART_COOKIE, encodeURIComponent(JSON.stringify(lines)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  store.delete(LEGACY_GUEST_CART_COOKIE);
}

function toGuestKey(productId: number, variantId: number | null) {
  return `${productId}:${variantId ?? 0}`;
}

async function buildLines(entries: { productId: number; variantId: number | null; quantity: number }[]): Promise<CartResult> {
  if (!entries.length) return { lines: [], subtotal: 0, weight: 0, itemCount: 0 };

  const productIds = [...new Set(entries.map((e) => e.productId))];
  const variantIds = [...new Set(entries.map((e) => e.variantId).filter((v): v is number => v != null))];

  const [products, variants] = await Promise.all([
    Product.findAll({
      where: { id: { [Op.in]: productIds } },
      include: [{ model: ProductImage, as: "images", separate: true, order: [["sort_order", "ASC"]] }],
    }),
    variantIds.length
      ? ProductVariant.findAll({ where: { id: { [Op.in]: variantIds } } })
      : Promise.resolve([]),
  ]);

  const productMap = new Map(products.map((p) => [p.id, p]));
  const variantMap = new Map(variants.map((v) => [v.id, v]));

  const lines: CartLine[] = [];
  for (const entry of entries) {
    const product = productMap.get(entry.productId);
    if (!product || product.status !== "active") continue;

    const variant = entry.variantId ? variantMap.get(entry.variantId) : null;
    if (entry.variantId && (!variant || !variant.is_active || variant.product_id !== product.id)) continue;

    const stock = variant ? variant.stock : product.stock;
    if (stock <= 0) continue;

    const basePrice = variant?.price != null ? toNumber(variant.price) : product.effectivePrice;
    const quantity = Math.min(Math.max(1, entry.quantity), Math.min(stock, MAX_QTY));
    const image = product.images?.find((i) => i.is_primary)?.url ?? product.images?.[0]?.url ?? null;

    lines.push({
      key: toGuestKey(product.id, variant?.id ?? null),
      productId: product.id,
      variantId: variant?.id ?? null,
      name: product.name,
      slug: product.slug,
      image,
      variantLabel: variant ? variant.label : null,
      unitPrice: basePrice,
      comparePrice: product.sale_price != null ? toNumber(product.price) : null,
      quantity,
      stock,
      weight: product.weight,
      maxQty: Math.min(stock, MAX_QTY),
      lineTotal: basePrice * quantity,
    });
  }

  return {
    lines,
    subtotal: lines.reduce((sum, l) => sum + l.lineTotal, 0),
    weight: lines.reduce((sum, l) => sum + l.weight * l.quantity, 0),
    itemCount: lines.reduce((sum, l) => sum + l.quantity, 0),
  };
}

export async function getCart(): Promise<CartResult> {
  const user = await getCurrentUser();

  if (!user) {
    const guest = await readGuestCart();
    return buildLines(guest.map((g) => ({ productId: g.p, variantId: g.v, quantity: g.q })));
  }

  const cart = await Cart.findOne({ where: { user_id: user.id } });
  if (!cart) return { lines: [], subtotal: 0, weight: 0, itemCount: 0 };

  const items = await CartItem.findAll({ where: { cart_id: cart.id } });
  return buildLines(items.map((i) => ({ productId: i.product_id, variantId: i.variant_id, quantity: i.quantity })));
}

export async function getCartCount(): Promise<number> {
  const user = await getCurrentUser();
  if (!user) {
    const guest = await readGuestCart();
    return guest.reduce((sum, g) => sum + g.q, 0);
  }
  const cart = await Cart.findOne({ where: { user_id: user.id }, attributes: ["id"], raw: true });
  if (!cart) return 0;
  const total = await CartItem.sum("quantity", { where: { cart_id: cart.id } });
  return Number(total) || 0;
}

export async function addToCart(input: { productId: number; variantId?: number | null; quantity?: number }) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };

  const quantity = Math.max(1, Math.min(MAX_QTY, Math.round(input.quantity ?? 1)));
  const product = await Product.findOne({ where: { id: input.productId, status: "active" } });
  if (!product) return { ok: false, message: "Produk tidak ditemukan atau tidak aktif." };

  let variant: ProductVariant | null = null;
  if (input.variantId) {
    variant = await ProductVariant.findOne({ where: { id: input.variantId, product_id: product.id, is_active: true } });
    if (!variant) return { ok: false, message: "Varian produk tidak tersedia." };
  }

  const stock = variant ? variant.stock : product.stock;
  if (stock <= 0) return { ok: false, message: "Stok produk habis." };

  if (user) {
    const [cart] = await Cart.findOrCreate({ where: { user_id: user.id }, defaults: { user_id: user.id } });
    const existing = await CartItem.findOne({
      where: { cart_id: cart.id, product_id: product.id, variant_id: input.variantId ?? null },
    });
    const nextQty = Math.min(stock, MAX_QTY, (existing?.quantity ?? 0) + quantity);
    if (existing) {
      await existing.update({ quantity: nextQty, unit_price: variant?.price ?? product.effectivePrice });
    } else {
      await CartItem.create({
        cart_id: cart.id,
        product_id: product.id,
        variant_id: input.variantId ?? null,
        quantity: nextQty,
        unit_price: variant?.price ?? product.effectivePrice,
      });
    }
  } else {
    const guest = await readGuestCart();
    const key = toGuestKey(product.id, input.variantId ?? null);
    const existing = guest.find((g) => toGuestKey(g.p, g.v) === key);
    if (existing) {
      existing.q = Math.min(stock, MAX_QTY, existing.q + quantity);
    } else {
      guest.push({ p: product.id, v: input.variantId ?? null, q: quantity });
    }
    await writeGuestCart(guest);
  }

  return { ok: true, message: `${product.name} ditambahkan ke keranjang.` };
}

export async function updateCartQuantity(productId: number, variantId: number | null, quantity: number) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };
  const qty = Math.max(0, Math.min(MAX_QTY, Math.round(quantity)));

  if (user) {
    const cart = await Cart.findOne({ where: { user_id: user.id } });
    if (!cart) return { ok: false, message: "Keranjang tidak ditemukan." };
    const item = await CartItem.findOne({ where: { cart_id: cart.id, product_id: productId, variant_id: variantId } });
    if (!item) return { ok: false, message: "Item tidak ditemukan." };
    if (qty === 0) await item.destroy();
    else await item.update({ quantity: qty });
  } else {
    const guest = await readGuestCart();
    const key = toGuestKey(productId, variantId);
    const next = guest.map((g) => (toGuestKey(g.p, g.v) === key ? { ...g, q: qty } : g)).filter((g) => g.q > 0);
    await writeGuestCart(next);
  }
  return { ok: true, message: "Keranjang diperbarui." };
}

export async function removeCartItem(productId: number, variantId: number | null) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };
  return updateCartQuantity(productId, variantId, 0);
}

export async function clearCart() {
  const user = await getCurrentUser();
  if (user) {
    const cart = await Cart.findOne({ where: { user_id: user.id } });
    if (cart) await CartItem.destroy({ where: { cart_id: cart.id } });
  } else {
    await writeGuestCart([]);
  }
  return { ok: true };
}

/** Dipanggil setelah login/register untuk menggabungkan keranjang guest ke database. */
export async function mergeGuestCart(userId: number) {
  const guest = await readGuestCart();
  if (!guest.length) return;

  const [cart] = await Cart.findOrCreate({ where: { user_id: userId }, defaults: { user_id: userId } });

  for (const line of guest) {
    const product = await Product.findOne({ where: { id: line.p, status: "active" } });
    if (!product) continue;
    let variant: ProductVariant | null = null;
    if (line.v) {
      variant = await ProductVariant.findOne({ where: { id: line.v, product_id: product.id, is_active: true } });
      if (!variant) continue;
    }
    const stock = variant ? variant.stock : product.stock;
    if (stock <= 0) continue;

    const existing = await CartItem.findOne({ where: { cart_id: cart.id, product_id: product.id, variant_id: line.v } });
    const qty = Math.min(stock, MAX_QTY, (existing?.quantity ?? 0) + line.q);
    if (existing) await existing.update({ quantity: qty });
    else await CartItem.create({
      cart_id: cart.id,
      product_id: product.id,
      variant_id: line.v,
      quantity: qty,
      unit_price: variant?.price ?? product.effectivePrice,
    });
  }

  await writeGuestCart([]);
}

// ---------------------------------------------------------------- Wishlist

export async function getWishlist(userId: number) {
  const wishlist = await Wishlist.findOrCreate({ where: { user_id: userId }, defaults: { user_id: userId } });
  return WishlistItem.findAll({
    where: { wishlist_id: wishlist[0].id },
    include: [{
      model: Product,
      as: "product",
      include: [{ model: ProductImage, as: "images", separate: true, limit: 1, order: [["sort_order", "ASC"]] }],
    }],
    order: [["created_at", "DESC"]],
  });
}

export async function toggleWishlist(userId: number, productId: number) {
  const [wishlist] = await Wishlist.findOrCreate({ where: { user_id: userId }, defaults: { user_id: userId } });
  const existing = await WishlistItem.findOne({ where: { wishlist_id: wishlist.id, product_id: productId } });
  if (existing) {
    await existing.destroy();
    return { ok: true, added: false, message: "Dihapus dari wishlist." };
  }
  await WishlistItem.create({ wishlist_id: wishlist.id, product_id: productId });
  return { ok: true, added: true, message: "Ditambahkan ke wishlist." };
}

export async function isInWishlist(userId: number, productId: number) {
  const wishlist = await Wishlist.findOne({ where: { user_id: userId }, attributes: ["id"], raw: true });
  if (!wishlist) return false;
  const count = await WishlistItem.count({ where: { wishlist_id: wishlist.id, product_id: productId } });
  return count > 0;
}
