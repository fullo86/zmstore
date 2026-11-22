import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export type OrderStatus = "PENDING" | "PROCESSING" | "PACKED" | "SHIPPED" | "DELIVERED" | "COMPLETED" | "CANCELLED";
export type PaymentStatus = "UNPAID" | "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "CANCELLED" | "REFUNDED";

export interface ShippingSnapshot {
  recipient_name: string;
  phone: string;
  email: string;
  province_id: string | null;
  province_name: string | null;
  city_id: string | null;
  city_name: string | null;
  district_id: string | null;
  district_name: string | null;
  postal_code: string | null;
  address: string;
  label?: string | null;
}

export interface OrderAttributes {
  id: number;
  order_number: string;
  user_id: number | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: ShippingSnapshot;
  shipping_method: "courier" | "pickup";
  shipping_courier: string | null;
  shipping_service: string | null;
  shipping_etd: string | null;
  shipping_cost: number;
  subtotal: number;
  discount: number;
  tax: number;
  grand_total: number;
  weight: number;
  coupon_id: number | null;
  coupon_code: string | null;
  notes: string | null;
  paid_at: Date | null;
  expires_at: Date | null;
  completed_at: Date | null;
  cancelled_at: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export type OrderCreationAttributes = Optional<
  OrderAttributes,
  | "id" | "user_id" | "status" | "payment_status" | "shipping_method" | "shipping_courier"
  | "shipping_service" | "shipping_etd" | "shipping_cost" | "subtotal" | "discount" | "tax"
  | "weight" | "coupon_id" | "coupon_code" | "notes" | "paid_at" | "expires_at"
  | "completed_at" | "cancelled_at" | "created_at" | "updated_at"
>;

export class Order extends Model<OrderAttributes, OrderCreationAttributes> implements OrderAttributes {
  declare id: number;
  declare order_number: string;
  declare user_id: number | null;
  declare status: OrderStatus;
  declare payment_status: PaymentStatus;
  declare customer_name: string;
  declare customer_email: string;
  declare customer_phone: string;
  declare shipping_address: ShippingSnapshot;
  declare shipping_method: "courier" | "pickup";
  declare shipping_courier: string | null;
  declare shipping_service: string | null;
  declare shipping_etd: string | null;
  declare shipping_cost: number;
  declare subtotal: number;
  declare discount: number;
  declare tax: number;
  declare grand_total: number;
  declare weight: number;
  declare coupon_id: number | null;
  declare coupon_code: string | null;
  declare notes: string | null;
  declare paid_at: Date | null;
  declare expires_at: Date | null;
  declare completed_at: Date | null;
  declare cancelled_at: Date | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;

  declare items?: import("./OrderItem").OrderItem[];
  declare payments?: import("./Payment").Payment[];
  declare shipment?: import("./Shipment").Shipment;
  declare statusHistory?: import("./OrderStatusHistory").OrderStatusHistory[];
  declare user?: import("./User").User;
}

export function initOrder(sequelize: Sequelize) {
  Order.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_number: { type: DataTypes.STRING(40), allowNull: false, unique: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      status: {
        type: DataTypes.ENUM("PENDING", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED", "COMPLETED", "CANCELLED"),
        allowNull: false, defaultValue: "PENDING",
      },
      payment_status: {
        type: DataTypes.ENUM("UNPAID", "PENDING", "PAID", "FAILED", "EXPIRED", "CANCELLED", "REFUNDED"),
        allowNull: false, defaultValue: "UNPAID",
      },
      customer_name: { type: DataTypes.STRING(120), allowNull: false },
      customer_email: { type: DataTypes.STRING(190), allowNull: false },
      customer_phone: { type: DataTypes.STRING(30), allowNull: false },
      shipping_address: { type: DataTypes.JSON, allowNull: false },
      shipping_method: { type: DataTypes.ENUM("courier", "pickup"), allowNull: false, defaultValue: "courier" },
      shipping_courier: { type: DataTypes.STRING(30), allowNull: true },
      shipping_service: { type: DataTypes.STRING(80), allowNull: true },
      shipping_etd: { type: DataTypes.STRING(50), allowNull: true },
      shipping_cost: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      subtotal: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      discount: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      tax: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      grand_total: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      weight: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      coupon_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      coupon_code: { type: DataTypes.STRING(50), allowNull: true },
      notes: { type: DataTypes.TEXT, allowNull: true },
      paid_at: { type: DataTypes.DATE, allowNull: true },
      expires_at: { type: DataTypes.DATE, allowNull: true },
      completed_at: { type: DataTypes.DATE, allowNull: true },
      cancelled_at: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, tableName: "orders", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Order;
}
