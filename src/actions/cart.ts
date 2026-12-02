"use server";

import { revalidatePath } from "next/cache";
import {
  addToCart, removeCartItem, updateCartQuantity, toggleWishlist,
} from "@/services/cart.service";
import { getCurrentUser } from "@/lib/auth";
import type { ActionState } from "@/actions/types";

export async function addToCartAction(input: {
  productId: number;
  variantId?: number | null;
  quantity?: number;
  redirectTo?: string;
}): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };
  const result = await addToCart(input);
  if (result.ok) revalidatePath("/cart");
  return result;
}

export async function updateCartQuantityAction(productId: number, variantId: number | null, quantity: number): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };
  const result = await updateCartQuantity(productId, variantId, quantity);
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return result;
}

export async function removeCartItemAction(productId: number, variantId: number | null): Promise<ActionState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Silakan masuk terlebih dahulu." };
  const result = await removeCartItem(productId, variantId);
  revalidatePath("/cart");
  revalidatePath("/checkout");
  return result;
}

export async function toggleWishlistAction(productId: number): Promise<ActionState & { added?: boolean }> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Masuk terlebih dahulu untuk menyimpan wishlist." };
  const result = await toggleWishlist(user.id, productId);
  revalidatePath("/wishlist");
  return result;
}
