import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface CouponAttributes {
  id: number;
  code: string;
  description: string | null;
  discount_type: "percentage" | "fixed";
  value: number;
  min_purchase: number;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  per_customer_limit: number;
  starts_at: Date | null;
  expires_at: Date | null;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type CouponCreationAttributes = Optional<
  CouponAttributes,
  "id" | "description" | "discount_type" | "min_purchase" | "max_discount" | "usage_limit"
  | "used_count" | "per_customer_limit" | "starts_at" | "expires_at" | "is_active" | "created_at" | "updated_at"
>;

export class Coupon extends Model<CouponAttributes, CouponCreationAttributes> implements CouponAttributes {
  declare id: number;
  declare code: string;
  declare description: string | null;
  declare discount_type: "percentage" | "fixed";
  declare value: number;
  declare min_purchase: number;
  declare max_discount: number | null;
  declare usage_limit: number | null;
  declare used_count: number;
  declare per_customer_limit: number;
  declare starts_at: Date | null;
  declare expires_at: Date | null;
  declare is_active: boolean;

  /** Hitung diskon untuk subtotal tertentu. */
  discountFor(subtotal: number): number {
    if (subtotal < Number(this.min_purchase)) return 0;
    let discount = this.discount_type === "percentage"
      ? (subtotal * Number(this.value)) / 100
      : Number(this.value);
    if (this.max_discount != null && discount > Number(this.max_discount)) {
      discount = Number(this.max_discount);
    }
    return Math.min(Math.round(discount), subtotal);
  }
}

export function initCoupon(sequelize: Sequelize) {
  Coupon.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      description: { type: DataTypes.STRING(255), allowNull: true },
      discount_type: { type: DataTypes.ENUM("percentage", "fixed"), allowNull: false, defaultValue: "percentage" },
      value: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      min_purchase: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      max_discount: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
      usage_limit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true },
      used_count: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      per_customer_limit: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      starts_at: { type: DataTypes.DATE, allowNull: true },
      expires_at: { type: DataTypes.DATE, allowNull: true },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { sequelize, tableName: "coupons", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Coupon;
}
