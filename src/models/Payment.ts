import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export type TransactionStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "CANCELLED" | "REFUNDED";

export interface PaymentAttributes {
  id: number;
  order_id: number;
  provider: string;
  payment_type: string | null;
  method_label: string | null;
  bank: string | null;
  va_number: string | null;
  bill_key: string | null;
  biller_code: string | null;
  store: string | null;
  payment_code: string | null;
  qr_string: string | null;
  qr_url: string | null;
  deeplink_url: string | null;
  provider_order_id: string | null;
  transaction_id: string | null;
  transaction_status: string | null;
  status: TransactionStatus;
  gross_amount: number;
  fraud_status: string | null;
  expiry_time: Date | null;
  paid_at: Date | null;
  raw_response: Record<string, unknown> | null;
  created_at?: Date;
  updated_at?: Date;
}

export type PaymentCreationAttributes = Optional<
  PaymentAttributes,
  | "id" | "provider" | "payment_type" | "method_label" | "bank" | "va_number" | "bill_key"
  | "biller_code" | "store" | "payment_code" | "qr_string" | "qr_url" | "deeplink_url"
  | "provider_order_id" | "transaction_id" | "transaction_status" | "status" | "fraud_status" | "expiry_time"
  | "paid_at" | "raw_response" | "created_at" | "updated_at"
>;

export class Payment extends Model<PaymentAttributes, PaymentCreationAttributes> implements PaymentAttributes {
  declare id: number;
  declare order_id: number;
  declare provider: string;
  declare payment_type: string | null;
  declare method_label: string | null;
  declare bank: string | null;
  declare va_number: string | null;
  declare bill_key: string | null;
  declare biller_code: string | null;
  declare store: string | null;
  declare payment_code: string | null;
  declare qr_string: string | null;
  declare qr_url: string | null;
  declare deeplink_url: string | null;
  declare provider_order_id: string | null;
  declare transaction_id: string | null;
  declare transaction_status: string | null;
  declare status: TransactionStatus;
  declare gross_amount: number;
  declare fraud_status: string | null;
  declare expiry_time: Date | null;
  declare paid_at: Date | null;
  declare raw_response: Record<string, unknown> | null;
  declare readonly created_at: Date;

  declare order?: import("./Order").Order;
}

export function initPayment(sequelize: Sequelize) {
  Payment.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      provider: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "midtrans" },
      payment_type: { type: DataTypes.STRING(40), allowNull: true },
      method_label: { type: DataTypes.STRING(80), allowNull: true },
      bank: { type: DataTypes.STRING(30), allowNull: true },
      va_number: { type: DataTypes.STRING(60), allowNull: true },
      bill_key: { type: DataTypes.STRING(60), allowNull: true },
      biller_code: { type: DataTypes.STRING(60), allowNull: true },
      store: { type: DataTypes.STRING(40), allowNull: true },
      payment_code: { type: DataTypes.STRING(60), allowNull: true },
      qr_string: { type: DataTypes.TEXT, allowNull: true },
      qr_url: { type: DataTypes.STRING(500), allowNull: true },
      deeplink_url: { type: DataTypes.STRING(1000), allowNull: true },
      provider_order_id: { type: DataTypes.STRING(80), allowNull: true, unique: true },
      transaction_id: { type: DataTypes.STRING(100), allowNull: true, unique: true },
      transaction_status: { type: DataTypes.STRING(40), allowNull: true },
      status: {
        type: DataTypes.ENUM("PENDING", "PAID", "FAILED", "EXPIRED", "CANCELLED", "REFUNDED"),
        allowNull: false, defaultValue: "PENDING",
      },
      gross_amount: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      fraud_status: { type: DataTypes.STRING(30), allowNull: true },
      expiry_time: { type: DataTypes.DATE, allowNull: true },
      paid_at: { type: DataTypes.DATE, allowNull: true },
      raw_response: { type: DataTypes.JSON, allowNull: true },
    },
    { sequelize, tableName: "payments", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Payment;
}
