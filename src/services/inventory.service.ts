import "server-only";

import { Op } from "sequelize";
import { sequelize, Product, ProductVariant, InventoryTransaction, User } from "@/models";
import { toNumber } from "@/lib/utils";

export async function adjustStock(input: {
  productId: number;
  variantId?: number | null;
  type: "in" | "out" | "adjustment";
  quantity: number;
  note?: string;
  userId: number;
  reference?: string;
}) {
  try {
    const result = await sequelize.transaction(async (t) => {
      const product = await Product.findByPk(input.productId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!product) throw new Error("Produk tidak ditemukan.");

      let variant: ProductVariant | null = null;
      if (input.variantId) {
        variant = await ProductVariant.findByPk(input.variantId, { transaction: t, lock: t.LOCK.UPDATE });
        if (!variant || variant.product_id !== product.id) throw new Error("Varian tidak valid.");
      }

      const current = variant ? variant.stock : product.stock;
      let next: number;
      if (input.type === "in") next = current + input.quantity;
      else if (input.type === "out") next = current - input.quantity;
      else next = input.quantity; // adjustment = stok opname (nilai akhir)

      if (next < 0) throw new Error("Stok tidak boleh negatif.");
      if (next > 1_000_000) throw new Error("Stok melebihi batas.");

      const delta = next - current;
      if (variant) {
        await variant.update({ stock: next }, { transaction: t });
        await product.update({ stock: Math.max(0, product.stock + delta) }, { transaction: t });
      } else {
        await product.update({ stock: next }, { transaction: t });
      }

      await InventoryTransaction.create({
        product_id: product.id,
        variant_id: variant?.id ?? null,
        type: input.type,
        quantity: delta,
        stock_before: current,
        stock_after: next,
        reference: input.reference ?? null,
        note: input.note ?? null,
        user_id: input.userId,
      }, { transaction: t });

      return { product, variant, before: current, after: next };
    });

    return { ok: true as const, ...result };
  } catch (error) {
    return { ok: false as const, message: error instanceof Error ? error.message : "Gagal menyesuaikan stok." };
  }
}

export async function getInventoryOverview(search?: string) {
  const where = search
    ? {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { sku: { [Op.like]: `%${search}%` } },
        ],
      }
    : {};
  const products = await Product.findAll({
    where,
    include: [{ model: ProductVariant, as: "variants", separate: true, order: [["id", "ASC"]] }],
    order: [["stock", "ASC"]],
    limit: 100,
  });
  return products;
}

export async function getInventoryTransactions(limit = 50) {
  return InventoryTransaction.findAll({
    include: [
      { model: Product, as: "product", attributes: ["id", "name", "sku"] },
      { model: User, as: "user", attributes: ["id", "name"] },
    ],
    order: [["created_at", "DESC"]],
    limit,
  });
}

export async function getLowStockProducts(threshold = 10) {
  return Product.findAll({
    where: { status: "active", stock: { [Op.lte]: threshold } },
    order: [["stock", "ASC"]],
    limit: 20,
  });
}

export { toNumber };
