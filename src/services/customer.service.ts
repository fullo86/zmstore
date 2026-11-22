import "server-only";

import { Op, Sequelize } from "sequelize";
import { User, UserAddress, Order, Role } from "@/models";

export async function listCustomers(params: { search?: string; page?: number; perPage?: number }) {
  const page = Math.max(1, params.page ?? 1);
  const perPage = Math.min(50, params.perPage ?? 20);
  const where: Record<string, unknown> = { role_id: 4 };
  if (params.search) {
    const q = `%${params.search}%`;
    where[Op.or as unknown as string] = [
      { name: { [Op.like]: q } },
      { email: { [Op.like]: q } },
      { phone: { [Op.like]: q } },
    ];
  }

  const { rows, count } = await User.findAndCountAll({
    where,
    attributes: { exclude: ["password_hash", "reset_token_hash", "reset_token_expires_at"] },
    order: [["created_at", "DESC"]],
    limit: perPage,
    offset: (page - 1) * perPage,
  });

  const ids = rows.map((u) => u.id);
  const stats = ids.length
    ? await Order.findAll({
        attributes: [
          "user_id",
          [Sequelize.fn("COUNT", Sequelize.col("id")), "orders"],
          [Sequelize.fn("SUM", Sequelize.literal("CASE WHEN payment_status = 'PAID' THEN grand_total ELSE 0 END")), "spending"],
        ],
        where: { user_id: { [Op.in]: ids } },
        group: ["user_id"],
        raw: true,
      })
    : [];
  const statMap = new Map(stats.map((s) => [Number(s.user_id), { orders: Number((s as unknown as { orders: number }).orders), spending: Number((s as unknown as { spending: number }).spending ?? 0) }]));

  return {
    rows: rows.map((user) => ({
      user,
      orders: statMap.get(user.id)?.orders ?? 0,
      spending: statMap.get(user.id)?.spending ?? 0,
    })),
    count, page, perPage, totalPages: Math.ceil(count / perPage),
  };
}

export async function getCustomerDetail(id: number) {
  const user = await User.findOne({
    where: { id, role_id: 4 },
    attributes: { exclude: ["password_hash", "reset_token_hash", "reset_token_expires_at"] },
    include: [
      { model: Role, as: "role", attributes: ["name", "label"] },
      { model: UserAddress, as: "addresses" },
    ],
  });
  if (!user) return null;

  const orders = await Order.findAll({
    where: { user_id: id },
    order: [["created_at", "DESC"]],
    limit: 50,
  });

  const paidOrders = orders.filter((o) => o.payment_status === "PAID");
  return {
    user,
    orders,
    stats: {
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      spending: paidOrders.reduce((sum, o) => sum + Number(o.grand_total), 0),
      lastOrder: orders[0]?.created_at ?? null,
    },
  };
}

export async function updateProfile(userId: number, data: { name: string; phone?: string; avatar?: string }) {
  await User.update(
    {
      name: data.name.trim(),
      phone: data.phone?.trim() || null,
      avatar: data.avatar?.trim() || null,
    },
    { where: { id: userId, role_id: 4 } },
  );
}

export async function listUserAddresses(userId: number) {
  return UserAddress.findAll({ where: { user_id: userId }, order: [["is_default", "DESC"], ["created_at", "DESC"]] });
}

export async function createAddress(userId: number, data: {
  label: string;
  recipient_name: string;
  phone: string;
  province_name?: string;
  city_name?: string;
  district_id?: string;
  district_name?: string;
  postal_code?: string;
  address: string;
  is_default?: boolean;
}) {
  if (data.is_default) {
    await UserAddress.update({ is_default: false }, { where: { user_id: userId } });
  }
  return UserAddress.create({
    user_id: userId,
    label: data.label,
    recipient_name: data.recipient_name,
    phone: data.phone,
    province_name: data.province_name || null,
    city_name: data.city_name || null,
    district_id: data.district_id || null,
    district_name: data.district_name || null,
    postal_code: data.postal_code || null,
    address: data.address,
    is_default: data.is_default ?? false,
  });
}

export async function updateAddress(userId: number, addressId: number, data: {
  label: string;
  recipient_name: string;
  phone: string;
  province_name?: string;
  city_name?: string;
  district_id?: string;
  district_name?: string;
  postal_code?: string;
  address: string;
  is_default?: boolean;
}) {
  const existing = await UserAddress.findOne({ where: { id: addressId, user_id: userId } });
  if (!existing) return null;
  if (data.is_default) {
    await UserAddress.update({ is_default: false }, { where: { user_id: userId } });
  }
  await existing.update({
    label: data.label,
    recipient_name: data.recipient_name,
    phone: data.phone,
    province_name: data.province_name || null,
    city_name: data.city_name || null,
    district_id: data.district_id || null,
    district_name: data.district_name || null,
    postal_code: data.postal_code || null,
    address: data.address,
    is_default: data.is_default ?? false,
  });
  return existing;
}

export async function deleteAddress(userId: number, addressId: number) {
  return UserAddress.destroy({ where: { id: addressId, user_id: userId } });
}
