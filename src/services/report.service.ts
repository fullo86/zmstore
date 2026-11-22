import "server-only";

import { Op, Sequelize, QueryTypes } from "sequelize";
import { Order, OrderItem, Product, User, Payment, sequelize } from "@/models";
import { toNumber } from "@/lib/utils";

export type DateRangeKey = "today" | "yesterday" | "7d" | "30d" | "month" | "year" | "all" | "custom";

export function resolveDateRange(range: DateRangeKey = "30d", from?: string, to?: string) {
  const now = new Date();
  let start = new Date(now);
  let end = new Date(now);

  switch (range) {
    case "today":
      start.setHours(0, 0, 0, 0);
      break;
    case "yesterday": {
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end = new Date(start);
      end.setHours(23, 59, 59, 999);
      break;
    }
    case "7d":
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      break;
    case "month":
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
    case "year":
      start = new Date(now.getFullYear(), 0, 1);
      break;
    case "all":
      start = new Date(2000, 0, 1);
      break;
    case "custom":
      start = from ? new Date(`${from}T00:00:00`) : new Date(now.getFullYear(), now.getMonth(), 1);
      end = to ? new Date(`${to}T23:59:59.999`) : now;
      break;
    case "30d":
    default:
      start.setDate(start.getDate() - 29);
      start.setHours(0, 0, 0, 0);
      break;
  }

  if (range !== "custom" && range !== "all") end.setHours(23, 59, 59, 999);
  if (range === "all") end = new Date(now.getFullYear() + 1, 0, 1);
  return { from: start, to: end };
}

export async function getDashboardData(range: DateRangeKey = "30d", from?: string, to?: string) {
  const { from: start, to: end } = resolveDateRange(range, from, to);
  const paidWhere = { payment_status: "PAID" as const, created_at: { [Op.between]: [start, end] as [Date, Date] } };
  const orderWhere = { created_at: { [Op.between]: [start, end] as [Date, Date] } };

  const [
    revenue, totalOrders, pendingOrders, completedOrders, cancelledOrders,
    totalProducts, totalCustomers, lowStock, recentOrders, revenueSeries,
    bestSellers, categorySales, topCustomers,
  ] = await Promise.all([
    Order.sum("grand_total", { where: paidWhere }),
    Order.count({ where: orderWhere }),
    Order.count({ where: { ...orderWhere, status: "PENDING" } }),
    Order.count({ where: { ...orderWhere, status: "COMPLETED" } }),
    Order.count({ where: { ...orderWhere, status: "CANCELLED" } }),
    Product.count({ where: { status: "active" } }),
    User.count({ where: { role_id: 4 } }),
    Product.count({ where: { status: "active", stock: { [Op.lte]: 10 } } }),
    Order.findAll({
      where: orderWhere,
      include: [{ model: OrderItem, as: "items", attributes: ["id", "product_name", "quantity", "image"] }],
      order: [["created_at", "DESC"]],
      limit: 6,
    }),
    Order.findAll({
      attributes: [
        [Sequelize.fn("DATE", Sequelize.col("created_at")), "date"],
        [Sequelize.fn("SUM", Sequelize.col("grand_total")), "revenue"],
        [Sequelize.fn("COUNT", Sequelize.col("id")), "orders"],
      ],
      where: paidWhere,
      group: [Sequelize.fn("DATE", Sequelize.col("created_at"))],
      order: [[Sequelize.literal("DATE(created_at)"), "ASC"]],
      raw: true,
    }) as unknown as Promise<{ date: string; revenue: string; orders: string }[]>,
    sequelize.query<{ product_name: string; qty: number; revenue: string }>(
      `SELECT oi.product_name, SUM(oi.quantity) AS qty, SUM(oi.total_price) AS revenue
       FROM order_items oi INNER JOIN orders o ON o.id = oi.order_id
       WHERE o.payment_status = 'PAID' AND o.created_at BETWEEN :start AND :end
       GROUP BY oi.product_name ORDER BY qty DESC LIMIT 5`,
      { replacements: { start, end }, type: QueryTypes.SELECT },
    ),
    sequelize.query<{ name: string; revenue: string; qty: number }>(
      `SELECT COALESCE(c.name, 'Tanpa Kategori') AS name, SUM(oi.total_price) AS revenue, SUM(oi.quantity) AS qty
       FROM order_items oi
       INNER JOIN orders o ON o.id = oi.order_id
       LEFT JOIN products p ON p.id = oi.product_id
       LEFT JOIN categories c ON c.id = p.category_id
       WHERE o.payment_status = 'PAID' AND o.created_at BETWEEN :start AND :end
       GROUP BY c.name ORDER BY revenue DESC LIMIT 6`,
      { replacements: { start, end }, type: QueryTypes.SELECT },
    ),
    sequelize.query<{ user_id: number; name: string; email: string; orders: number; spending: string }>(
      `SELECT o.user_id, u.name, u.email, COUNT(o.id) AS orders, SUM(o.grand_total) AS spending
       FROM orders o INNER JOIN users u ON u.id = o.user_id
       WHERE o.payment_status = 'PAID' AND o.created_at BETWEEN :start AND :end
       GROUP BY o.user_id, u.name, u.email ORDER BY spending DESC LIMIT 5`,
      { replacements: { start, end }, type: QueryTypes.SELECT },
    ),
  ]);

  return {
    period: { from: start, to: end },
    stats: {
      revenue: toNumber(revenue),
      totalOrders,
      pendingOrders,
      completedOrders,
      cancelledOrders,
      totalProducts,
      totalCustomers,
      lowStock,
    },
    recentOrders,
    revenueSeries: revenueSeries.map((r) => ({ date: r.date, revenue: toNumber(r.revenue), orders: Number(r.orders) })),
    bestSellers: bestSellers.map((b) => ({ name: b.product_name, qty: Number(b.qty), revenue: toNumber(b.revenue) })),
    categorySales: categorySales.map((c) => ({ name: c.name, revenue: toNumber(c.revenue), qty: Number(c.qty) })),
    topCustomers: topCustomers.map((c) => ({ ...c, spending: toNumber(c.spending), orders: Number(c.orders) })),
  };
}

export async function getSalesReport(range: DateRangeKey, from?: string, to?: string) {
  const { from: start, to: end } = resolveDateRange(range, from, to);
  const orders = await Order.findAll({
    where: { created_at: { [Op.between]: [start, end] } },
    include: [{ model: OrderItem, as: "items" }],
    order: [["created_at", "DESC"]],
    limit: 1000,
  });

  const paid = orders.filter((o) => o.payment_status === "PAID");
  const revenue = paid.reduce((sum, o) => sum + toNumber(o.grand_total), 0);
  const itemsSold = paid.reduce((sum, o) => sum + (o.items?.reduce((s, i) => s + i.quantity, 0) ?? 0), 0);

  const payments = await Payment.findAll({
    include: [{ model: Order, as: "order", attributes: ["order_number", "customer_name"] }],
    order: [["created_at", "DESC"]],
    limit: 500,
  });

  const productStats = await sequelize.query<{ product_name: string; sku: string; qty: number; revenue: string }>(
    `SELECT oi.product_name, oi.product_sku AS sku, SUM(oi.quantity) AS qty, SUM(oi.total_price) AS revenue
     FROM order_items oi INNER JOIN orders o ON o.id = oi.order_id
     WHERE o.payment_status = 'PAID' AND o.created_at BETWEEN :start AND :end
     GROUP BY oi.product_name, oi.product_sku ORDER BY qty DESC LIMIT 100`,
    { replacements: { start, end }, type: QueryTypes.SELECT },
  );

  return {
    period: { from: start, to: end },
    orders,
    payments,
    summary: {
      totalOrders: orders.length,
      paidOrders: paid.length,
      revenue,
      averageOrderValue: paid.length ? revenue / paid.length : 0,
      itemsSold,
    },
    productStats: productStats.map((p) => ({ ...p, qty: Number(p.qty), revenue: toNumber(p.revenue) })),
  };
}

export function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const escape = (value: string | number | null | undefined) => {
    const text = value == null ? "" : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  return [headers.map(escape).join(","), ...rows.map((row) => row.map(escape).join(","))].join("\r\n");
}
