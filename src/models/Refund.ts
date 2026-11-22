import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface RefundAttributes {
  id: number;
  payment_id: number;
  order_id: number;
  amount: number;
  reason: string | null;
  status: "REQUESTED" | "APPROVED" | "REJECTED" | "FAILED";
  midtrans_refund_id: string | null;
  raw_response: Record<string, unknown> | null;
  created_at?: Date;
  updated_at?: Date;
}

export type RefundCreationAttributes = Optional<
  RefundAttributes,
  "id" | "reason" | "status" | "midtrans_refund_id" | "raw_response" | "created_at" | "updated_at"
>;

export class Refund extends Model<RefundAttributes, RefundCreationAttributes> implements RefundAttributes {
  declare id: number;
  declare payment_id: number;
  declare order_id: number;
  declare amount: number;
  declare reason: string | null;
  declare status: "REQUESTED" | "APPROVED" | "REJECTED" | "FAILED";
  declare midtrans_refund_id: string | null;
  declare raw_response: Record<string, unknown> | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

export function initRefund(sequelize: Sequelize) {
  Refund.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      payment_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      order_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      reason: { type: DataTypes.STRING(255), allowNull: true },
      status: { type: DataTypes.ENUM("REQUESTED", "APPROVED", "REJECTED", "FAILED"), allowNull: false, defaultValue: "REQUESTED" },
      midtrans_refund_id: { type: DataTypes.STRING(100), allowNull: true },
      raw_response: { type: DataTypes.JSON, allowNull: true },
    },
    { sequelize, tableName: "refunds", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Refund;
}
