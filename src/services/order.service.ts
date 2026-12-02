import "server-only";

import { cookies } from "next/headers";
import { Op, Transaction, WhereOptions } from "sequelize";
import {
  sequelize, Order, OrderItem, OrderStatusHistory, Product, ProductVariant, ProductImage, Shipment,
  Coupon, CouponUsage, InventoryTransaction, UserAddress, User, Payment,
} from "@/models";
import { getCart } from "@/services/cart.service";
import { validateShippingSelection } from "@/services/shipping.service";
import { validateCoupon } from "@/services/coupon.service";
import { getStoreSettings } from "@/lib/settings";
import { getCurrentUser } from "@/lib/auth";
import { generateOrderNumber, toNumber } from "@/lib/utils";
import { calculateOrderTotals } from "@/lib/pricing";
import { queueOrderEmail, queuePaymentSuccessEmails } from "@/services/notification.service";
import type { ShippingSnapshot, OrderStatus } from "@/models/Order";

export const GUEST_ORDER_COOKIE = "zms_guest_orders";
export const LEGACY_GUEST_ORDER_COOKIE = "lmr_guest_orders";

export interface CreateOrderInput {
  recipient_name: string;
  email: string;
  phone: string;
  province_name?: string;
  city_name?: string;
  district_id?: string;
  district_name?: string;
  postal_code?: string;
  address: string;
  notes?: string;
  shipping_method: "courier" | "pickup";
  courier?: string;
  service?: string;
  payment_method: string;
  coupon_code?: string;
  save_address?: boolean;
}

export type CreateOrderResult =
  | { ok: true; order: Order; paymentMethod: string }
  | { ok: false; message: string };

export async function createOrder(input: CreateOrderInput): Promise<CreateOrderResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Login diperlukan untuk checkout." };
  const cart = await getCart();
  if (!cart.lines.length) return { ok: false, message: "Keranjang belanja kosong." };

  const settings = await getStoreSettings();
  if (settings.maintenance_mode === "true") {
    return { ok: false, message: "Toko sedang dalam mode pemeliharaan." };
  }

  if (user && settings.require_email_verification === "true" && !user.emailVerified) {
    return {
      ok: false,
      message: "Verifikasi email kamu terlebih dahulu sebelum checkout. Buka menu Akun untuk mengirim ulang email verifikasi.",
    };
  }

  const shippingResult = await validateShippingSelection({
    method: input.shipping_method,
    destinationId: input.district_id,
    weight: cart.weight,
    courier: input.courier,
    service: input.service,
  });
  if (!shippingResult.ok) return { ok: false, message: shippingResult.message };
  const shipping = shippingResult.shipping;

  const couponResult = input.coupon_code
    ? await validateCoupon(input.coupon_code, cart.subtotal, user?.id)
    : null;
  if (input.coupon_code && couponResult && !couponResult.valid) {
    return { ok: false, message: couponResult.message };
  }

  const snapshot: ShippingSnapshot = {
    recipient_name: input.recipient_name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim().toLowerCase(),
    province_id: null,
    province_name: input.province_name || null,
    city_id: null,
    city_name: input.city_name || null,
    district_id: input.district_id || null,
    district_name: input.district_name || null,
    postal_code: input.postal_code || null,
    address: input.address.trim(),
    label: input.shipping_method === "pickup" ? "Ambil di Toko" : null,
  };

  try {
    const order = await sequelize.transaction(async (t) => {
      let subtotal = 0;
      let weight = 0;
      const lockedLines: { product: Product; variant: ProductVariant | null; quantity: number; price: number }[] = [];

      for (const line of cart.lines) {
        const product = await Product.findByPk(line.productId, { transaction: t, lock: t.LOCK.UPDATE });
        if (!product || product.status !== "active") {
          throw new OrderError(`${line.name} sudah tidak tersedia.`);
        }
        let variant: ProductVariant | null = null;
        if (line.variantId) {
          variant = await ProductVariant.findByPk(line.variantId, { transaction: t, lock: t.LOCK.UPDATE });
          if (!variant || variant.product_id !== product.id || !variant.is_active) {
            throw new OrderError(`Varian ${line.name} tidak tersedia lagi.`);
          }
        }

        const stock = variant ? variant.stock : product.stock;
        if (stock < line.quantity) {
          throw new OrderError(`Stok ${product.name} tidak mencukupi (tersisa ${stock}).`);
        }

        const price = variant?.price != null ? toNumber(variant.price) : product.effectivePrice;
        subtotal += price * line.quantity;
        weight += product.weight * line.quantity;
        lockedLines.push({ product, variant, quantity: line.quantity, price });
      }

      let coupon: Coupon | null = null;
      let discount = 0;
      if (couponResult?.valid && couponResult.coupon) {
        coupon = await Coupon.findByPk(couponResult.coupon.id, { transaction: t, lock: t.LOCK.UPDATE });
        if (!coupon || !coupon.is_active) throw new OrderError("Kupon tidak lagi berlaku.");
        if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) {
          throw new OrderError("Kuota kupon sudah habis.");
        }
        if (user) {
          const used = await CouponUsage.count({
            where: { coupon_id: coupon.id, user_id: user.id },
            transaction: t,
          });
          if (used >= coupon.per_customer_limit) throw new OrderError("Kamu sudah menggunakan kupon ini.");
        }
        discount = coupon.discountFor(subtotal);
      }

      const taxPercent = settings.tax_enabled === "true" ? toNumber(settings.tax_percent) : 0;
      const totals = calculateOrderTotals({
        subtotal,
        discount,
        shippingCost: shipping.cost,
        taxPercent,
        freeShippingMin: toNumber(settings.free_shipping_min),
        shippingMethod: shipping.method,
      });
      const { shippingCost, tax, grandTotal } = totals;

      const orderNumber = generateOrderNumber();
      const order = await Order.create({
        order_number: orderNumber,
        user_id: user?.id ?? null,
        status: "PENDING",
        payment_status: "UNPAID",
        customer_name: snapshot.recipient_name,
        customer_email: snapshot.email,
        customer_phone: snapshot.phone,
        shipping_address: snapshot,
        shipping_method: shipping.method,
        shipping_courier: shipping.courier,
        shipping_service: shipping.service,
        shipping_etd: shipping.etd,
        shipping_cost: shippingCost,
        subtotal,
        discount,
        tax,
        grand_total: grandTotal,
        weight,
        coupon_id: coupon?.id ?? null,
        coupon_code: coupon?.code ?? null,
        notes: input.notes?.trim() || null,
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
      }, { transaction: t });

      for (const line of lockedLines) {
        const primaryImageRecord = await ProductImage.findOne({
          where: { product_id: line.product.id },
          order: [["is_primary", "DESC"], ["sort_order", "ASC"]],
          transaction: t,
        });
        const primaryImage = primaryImageRecord?.url ?? null;

        await OrderItem.create({
          order_id: order.id,
          product_id: line.product.id,
          variant_id: line.variant?.id ?? null,
          product_name: line.product.name,
          product_sku: line.variant?.sku ?? line.product.sku,
          variant_label: line.variant?.label ?? null,
          image: primaryImage,
          unit_price: line.price,
          quantity: line.quantity,
          total_price: line.price * line.quantity,
          weight: line.product.weight,
        }, { transaction: t });

        const stockBefore = line.variant ? line.variant.stock : line.product.stock;
        if (line.variant) {
          await line.variant.update({ stock: line.variant.stock - line.quantity }, { transaction: t });
        }
        await line.product.update({ stock: line.product.stock - line.quantity }, { transaction: t });

        await InventoryTransaction.create({
          product_id: line.product.id,
          variant_id: line.variant?.id ?? null,
          type: "out",
          quantity: -line.quantity,
          stock_before: stockBefore,
          stock_after: stockBefore - line.quantity,
          reference: orderNumber,
          note: "Reservasi stok pesanan",
          user_id: user?.id ?? null,
        }, { transaction: t });
      }

      if (coupon) {
        await coupon.update({ used_count: coupon.used_count + 1 }, { transaction: t });
        await CouponUsage.create({
          coupon_id: coupon.id,
          user_id: user?.id ?? null,
          order_id: order.id,
          discount_amount: discount,
          used_at: new Date(),
        }, { transaction: t });
      }

      await OrderStatusHistory.create({
        order_id: order.id,
        status: "PENDING",
        note: "Pesanan dibuat dan stok direservasi.",
        changed_by: user?.id ?? null,
      }, { transaction: t });

      if (shipping.method === "courier") {
        await Shipment.create({
          order_id: order.id,
          courier: shipping.courier!,
          service: shipping.service,
          cost: shipping.cost,
          status: "PENDING",
          destination: snapshot as unknown as Record<string, unknown>,
        }, { transaction: t });
      }

      if (user) {
        const { Cart, CartItem } = await import("@/models");
        const dbCart = await Cart.findOne({ where: { user_id: user.id }, transaction: t });
        if (dbCart) await CartItem.destroy({ where: { cart_id: dbCart.id }, transaction: t });

        if (input.save_address) {
          await UserAddress.create({
            user_id: user.id,
            label: input.shipping_method === "pickup" ? "Ambil di Toko" : "Alamat Checkout",
            recipient_name: snapshot.recipient_name,
            phone: snapshot.phone,
            district_id: snapshot.district_id,
            district_name: snapshot.district_name,
            province_name: snapshot.province_name,
            city_name: snapshot.city_name,
            postal_code: snapshot.postal_code,
            address: snapshot.address,
            is_default: false,
          }, { transaction: t });
        }
      }

      return order;
    });

    if (!user) {
      await grantGuestOrderAccess(order.order_number);
      // Hapus cookie keranjang guest setelah order dibuat.
      const store = await cookies();
      store.delete("zms_cart");
      store.delete("lmr_cart");
    }

    return { ok: true, order, paymentMethod: input.payment_method };
  } catch (error) {
    if (error instanceof OrderError) return { ok: false, message: error.message };
    console.error("[createOrder]", error);
    return { ok: false, message: "Terjadi kesalahan saat membuat pesanan. Silakan coba lagi." };
  }
}

class OrderError extends Error {}

export async function grantGuestOrderAccess(orderNumber: string) {
  const store = await cookies();
  const raw = store.get(GUEST_ORDER_COOKIE)?.value ?? store.get(LEGACY_GUEST_ORDER_COOKIE)?.value;
  let list: string[] = [];
  try {
    list = raw ? JSON.parse(decodeURIComponent(raw)) : [];
  } catch {
    list = [];
  }
  list = [orderNumber, ...list.filter((n) => n !== orderNumber)].slice(0, 20);
  store.set(GUEST_ORDER_COOKIE, encodeURIComponent(JSON.stringify(list)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  store.delete(LEGACY_GUEST_ORDER_COOKIE);
}

export async function hasGuestOrderAccess(orderNumber: string) {
  const store = await cookies();
  const raw = store.get(GUEST_ORDER_COOKIE)?.value ?? store.get(LEGACY_GUEST_ORDER_COOKIE)?.value;
  if (!raw) return false;
  try {
    const list = JSON.parse(decodeURIComponent(raw)) as string[];
    return Array.isArray(list) && list.includes(orderNumber);
  } catch {
    return false;
  }
}

const orderIncludes = [
  { model: OrderItem, as: "items" },
  { model: Payment, as: "payments", separate: true as const, order: [["created_at", "DESC"] as [string, "DESC"]] },
  { model: Shipment, as: "shipment" },
  { model: OrderStatusHistory, as: "statusHistory", separate: true as const, order: [["created_at", "ASC"] as [string, "ASC"]] },
];

/** Akses order: pemilik, staff admin, atau guest yang memiliki cookie order. */
export async function getOrderForView(orderNumber: string, opts: { allowStaff?: boolean } = {}) {
  const order = await Order.findOne({
    where: { order_number: orderNumber },
    include: [
      ...orderIncludes,
      { model: User, as: "user", attributes: ["id", "name", "email", "phone"] },
    ],
  });
  if (!order) return null;

  const user = await getCurrentUser();
  if (user && (order.user_id === user.id || (opts.allowStaff && ["SUPER_ADMIN", "ADMIN", "STAFF"].includes(user.role)))) {
    return order;
  }
  if (!order.user_id && (await hasGuestOrderAccess(orderNumber))) return order;
  return null;
}

export async function getOrderById(id: number) {
  return Order.findByPk(id, {
    include: [
      ...orderIncludes,
      { model: User, as: "user", attributes: ["id", "name", "email", "phone"] },
    ],
  });
}

export async function getOrdersForUser(userId: number) {
  return Order.findAll({
    where: { user_id: userId },
    include: [{ model: OrderItem, as: "items" }, { model: Shipment, as: "shipment" }],
    order: [["created_at", "DESC"]],
  });
}

export async function getLatestPayment(orderId: number) {
  return Payment.findOne({ where: { order_id: orderId }, order: [["created_at", "DESC"]] });
}

// ------------------------------------------------------------------ Admin

export interface AdminOrderFilters {
  search?: string;
  status?: string;
  paymentStatus?: string;
  from?: string;
  to?: string;
  page?: number;
  perPage?: number;
}

export async function listOrdersAdmin(filters: AdminOrderFilters) {
  const page = Math.max(1, filters.page ?? 1);
  const perPage = Math.min(100, filters.perPage ?? 20);
  const and: WhereOptions[] = [];

  if (filters.search) {
    const q = `%${filters.search.trim()}%`;
    and.push({
      [Op.or]: [
        { order_number: { [Op.like]: q } },
        { customer_name: { [Op.like]: q } },
        { customer_email: { [Op.like]: q } },
      ],
    } as WhereOptions);
  }
  if (filters.status) and.push({ status: filters.status });
  if (filters.paymentStatus) and.push({ payment_status: filters.paymentStatus });
  if (filters.from) and.push({ created_at: { [Op.gte]: new Date(filters.from) } });
  if (filters.to) and.push({ created_at: { [Op.lte]: new Date(`${filters.to}T23:59:59`) } });

  const { rows, count } = await Order.findAndCountAll({
    where: and.length ? { [Op.and]: and } : {},
    include: [{ model: OrderItem, as: "items" }],
    order: [["created_at", "DESC"]],
    limit: perPage,
    offset: (page - 1) * perPage,
    distinct: true,
  });

  return { rows, count, page, perPage, totalPages: Math.ceil(count / perPage) };
}

const TRANSITIONS: Record<string, string[]> = {
  PENDING: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export async function updateOrderStatus(
  orderId: number,
  newStatus: OrderStatus,
  options: { note?: string; changedBy: number; trackingNumber?: string; courier?: string },
) {
  try {
    const result = await sequelize.transaction(async (t) => {
      const order = await Order.findByPk(orderId, {
        transaction: t,
        lock: t.LOCK.UPDATE,
        include: [{ model: Shipment, as: "shipment" }],
      });
      if (!order) throw new OrderError("Pesanan tidak ditemukan.");
      if (order.status === newStatus) throw new OrderError("Status pesanan sudah sama.");

      const allowed = TRANSITIONS[order.status] ?? [];
      if (!allowed.includes(newStatus)) {
        throw new OrderError(`Status tidak dapat diubah dari ${order.status} ke ${newStatus}.`);
      }

      if (newStatus === "CANCELLED") {
        if (order.payment_status === "PAID") {
          throw new OrderError("Pesanan sudah dibayar. Proses refund terlebih dahulu sebelum membatalkan.");
        }
        await restockOrder(order, t, `Pembatalan ${order.order_number}`);
        await order.update({ status: "CANCELLED", cancelled_at: new Date() }, { transaction: t });
      } else if (newStatus === "SHIPPED") {
        if (order.shipping_method === "courier" && !options.trackingNumber && !order.shipment?.tracking_number) {
          throw new OrderError("Nomor resi wajib diisi sebelum menandai pesanan dikirim.");
        }
        await order.update({ status: newStatus }, { transaction: t });
        if (order.shipment) {
          await order.shipment.update({
            status: "IN_TRANSIT",
            tracking_number: options.trackingNumber || order.shipment.tracking_number,
            shipped_at: new Date(),
          }, { transaction: t });
        }
      } else if (newStatus === "DELIVERED") {
        await order.update({ status: newStatus }, { transaction: t });
        if (order.shipment) {
          await order.shipment.update({ status: "DELIVERED", delivered_at: new Date() }, { transaction: t });
        }
      } else if (newStatus === "COMPLETED") {
        await order.update({ status: newStatus, completed_at: new Date() }, { transaction: t });
      } else if (newStatus === "PACKED") {
        await order.update({ status: newStatus }, { transaction: t });
      } else {
        await order.update({ status: newStatus }, { transaction: t });
      }

      if (options.trackingNumber && order.shipment) {
        await order.shipment.update({
          tracking_number: options.trackingNumber,
          ...(options.courier ? { courier: options.courier } : {}),
        }, { transaction: t });
      }

      await OrderStatusHistory.create({
        order_id: order.id,
        status: newStatus,
        note: options.note?.trim() || null,
        changed_by: options.changedBy,
      }, { transaction: t });

      return order;
    });

    const templateByStatus: Partial<Record<OrderStatus, string>> = {
      PROCESSING: "order-processing",
      PACKED: "order-processing",
      SHIPPED: "order-shipped",
      DELIVERED: "order-delivered",
      COMPLETED: "order-delivered",
      CANCELLED: "order-cancelled",
    };
    const template = templateByStatus[newStatus];
    if (template) queueOrderEmail(result.id, template);

    return { ok: true as const, order: result };
  } catch (error) {
    if (error instanceof OrderError) return { ok: false as const, message: error.message };
    console.error("[updateOrderStatus]", error);
    return { ok: false as const, message: "Gagal memperbarui status pesanan." };
  }
}

async function restockOrder(order: Order, t: Transaction, note: string) {
  const items = await OrderItem.findAll({ where: { order_id: order.id }, transaction: t });
  for (const item of items) {
    if (!item.product_id) continue;
    const product = await Product.findByPk(item.product_id, { transaction: t, lock: t.LOCK.UPDATE });
    if (!product) continue;
    const before = product.stock;
    // sold_count hanya bertambah saat pembayaran sukses, jadi tidak dikurangi di sini.
    await product.update({ stock: product.stock + item.quantity }, { transaction: t });

    if (item.variant_id) {
      const variant = await ProductVariant.findByPk(item.variant_id, { transaction: t, lock: t.LOCK.UPDATE });
      if (variant) await variant.update({ stock: variant.stock + item.quantity }, { transaction: t });
    }

    await InventoryTransaction.create({
      product_id: product.id,
      variant_id: item.variant_id,
      type: "in",
      quantity: item.quantity,
      stock_before: before,
      stock_after: before + item.quantity,
      reference: order.order_number,
      note,
      user_id: null,
    }, { transaction: t });
  }
}

/** Idempotent: dipanggil oleh webhook / status sync ketika pembayaran sukses. */
export async function markOrderPaid(orderId: number, transaction?: Transaction) {
  const run = async (t: Transaction) => {
    const order = await Order.findByPk(orderId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!order) return { updated: false, order: null };
    if (order.payment_status === "PAID") return { updated: false, order };

    await order.update({
      payment_status: "PAID",
      paid_at: order.paid_at ?? new Date(),
      status: order.status === "PENDING" ? "PROCESSING" : order.status,
    }, { transaction: t });

    await OrderStatusHistory.create({
      order_id: order.id,
      status: "PAID",
      note: "Pembayaran berhasil diverifikasi.",
      changed_by: null,
    }, { transaction: t });

    const items = await OrderItem.findAll({ where: { order_id: order.id }, transaction: t });
    for (const item of items) {
      if (!item.product_id) continue;
      await Product.increment(
        { sold_count: item.quantity },
        { where: { id: item.product_id }, transaction: t },
      );
    }

    return { updated: true, order };
  };

  const result = transaction ? await run(transaction) : await sequelize.transaction(run);
  if (!transaction && result.updated && result.order) {
    queuePaymentSuccessEmails(result.order.id);
  }
  return result;
}

export interface CancelUnpaidContext {
  actor?: "customer" | "admin" | "system";
  changedBy?: number | null;
  note?: string;
}

function paymentStatusTemplate(paymentStatus: "FAILED" | "EXPIRED" | "CANCELLED"): string {
  if (paymentStatus === "FAILED") return "payment-failed";
  if (paymentStatus === "EXPIRED") return "order-expired";
  return "order-cancelled";
}

/** Idempotent: membatalkan order karena pembayaran gagal/kedaluwarsa. */
export async function cancelUnpaidOrder(
  orderId: number,
  paymentStatus: "FAILED" | "EXPIRED" | "CANCELLED",
  transaction?: Transaction,
  context: CancelUnpaidContext = {},
) {
  const run = async (t: Transaction) => {
    const order = await Order.findByPk(orderId, { transaction: t, lock: t.LOCK.UPDATE });
    if (!order) return { updated: false, orderId };
    if (order.payment_status === "PAID") return { updated: false, orderId };

    const alreadyCancelled = order.status === "CANCELLED";
    if (!alreadyCancelled) {
      await restockOrder(order, t, `Pembayaran ${paymentStatus.toLowerCase()}`);
      await order.update({
        status: "CANCELLED",
        payment_status: paymentStatus,
        cancelled_at: new Date(),
      }, { transaction: t });
      await OrderStatusHistory.create({
        order_id: order.id,
        status: "CANCELLED",
        note: context.note?.trim()
          || `Pembayaran ${paymentStatus === "EXPIRED" ? "kedaluwarsa" : paymentStatus === "FAILED" ? "gagal" : "dibatalkan"}.`,
        changed_by: context.changedBy ?? null,
      }, { transaction: t });
    } else {
      await order.update({ payment_status: paymentStatus }, { transaction: t });
    }

    return { updated: true, orderId: order.id, alreadyCancelled };
  };

  const result = transaction ? await run(transaction) : await sequelize.transaction(run);
  if (!transaction && result.updated) {
    queueOrderEmail(orderId, paymentStatusTemplate(paymentStatus));
  }
  return result;
}
