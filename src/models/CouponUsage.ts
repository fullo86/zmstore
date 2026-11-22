import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface CouponUsageAttributes {
  id: number;
  coupon_id: number;
  user_id: number | null;
  order_id: number;
  discount_amount: number;
  used_at: Date;
  created_at?: Date;
  updated_at?: Date;
}

export type CouponUsageCreationAttributes = Optional<CouponUsageAttributes, "id" | "user_id" | "used_at" | "created_at" | "updated_at">;

export class CouponUsage extends Model<CouponUsageAttributes, CouponUsageCreationAttributes> implements CouponUsageAttributes {
  declare id: number;
  declare coupon_id: number;
  declare user_id: number | null;
  declare order_id: number;
  declare discount_amount: number;
  declare used_at: Date;
}

export function initCouponUsage(sequelize: Sequelize) {
  CouponUsage.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      coupon_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      order_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      discount_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      used_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    },
    { sequelize, tableName: "coupon_usages", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return CouponUsage;
}
