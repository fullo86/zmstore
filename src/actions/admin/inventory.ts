"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { inventorySchema, formatZodError, formDataToObject } from "@/lib/validations";
import { adjustStock } from "@/services/inventory.service";
import type { ActionState } from "@/actions/types";

export async function adjustStockAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireAdmin("inventory.manage");
  const parsed = inventorySchema.safeParse(formDataToObject(formData));
  if (!parsed.success) return { ok: false, errors: formatZodError(parsed.error) };
  const data = parsed.data;

  const result = await adjustStock({
    productId: data.product_id,
    variantId: data.variant_id ? Number(data.variant_id) : null,
    type: data.type,
    quantity: data.quantity,
    note: data.note || undefined,
    userId: user.id,
    reference: "admin-manual",
  });

  if (!result.ok) return { ok: false, message: result.message };

  await logActivity({
    user,
    action: "inventory.adjust",
    subjectType: "product",
    subjectId: data.product_id,
    description: `Penyesuaian stok (${data.type}) sebanyak ${data.quantity}`,
    properties: { variantId: data.variant_id || null, before: result.before, after: result.after },
  });

  revalidatePath("/admin/inventory");
  revalidatePath(`/admin/products/${data.product_id}`);
  return { ok: true, message: `Stok diperbarui: ${result.before} → ${result.after}.` };
}
