import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface PaymentNotificationAttributes {
  id: number;
  payment_id: number | null;
  order_id: string;
  transaction_id: string | null;
  transaction_status: string | null;
  status_code: string | null;
  gross_amount: number | null;
  signature_key: string | null;
  raw_body: Record<string, unknown> | null;
  is_processed: boolean;
  processed_at: Date | null;
  note: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export type PaymentNotificationCreationAttributes = Optional<
  PaymentNotificationAttributes,
  | "id" | "payment_id" | "transaction_id" | "transaction_status" | "status_code"
  | "gross_amount" | "signature_key" | "raw_body" | "is_processed" | "processed_at" | "note"
  | "created_at" | "updated_at"
>;

export class PaymentNotification extends Model<PaymentNotificationAttributes, PaymentNotificationCreationAttributes> implements PaymentNotificationAttributes {
  declare id: number;
  declare payment_id: number | null;
  declare order_id: string;
  declare transaction_id: string | null;
  declare transaction_status: string | null;
  declare status_code: string | null;
  declare gross_amount: number | null;
  declare signature_key: string | null;
  declare raw_body: Record<string, unknown> | null;
  declare is_processed: boolean;
  declare processed_at: Date | null;
  declare note: string | null;
}

export function initPaymentNotification(sequelize: Sequelize) {
  PaymentNotification.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      payment_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      order_id: { type: DataTypes.STRING(50), allowNull: false },
      transaction_id: { type: DataTypes.STRING(100), allowNull: true },
      transaction_status: { type: DataTypes.STRING(40), allowNull: true },
      status_code: { type: DataTypes.STRING(10), allowNull: true },
      gross_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
      signature_key: { type: DataTypes.STRING(255), allowNull: true },
      raw_body: { type: DataTypes.JSON, allowNull: true },
      is_processed: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      processed_at: { type: DataTypes.DATE, allowNull: true },
      note: { type: DataTypes.STRING(255), allowNull: true },
    },
    { sequelize, tableName: "payment_notifications", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return PaymentNotification;
}
