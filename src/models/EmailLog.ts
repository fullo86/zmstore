import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export type EmailLogStatus = "SENT" | "FAILED" | "SKIPPED";

export interface EmailLogAttributes {
  id: number;
  user_id: number | null;
  order_id: number | null;
  to_email: string;
  template: string;
  subject: string;
  status: EmailLogStatus;
  error: string | null;
  message_id: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export type EmailLogCreationAttributes = Optional<
  EmailLogAttributes,
  "id" | "user_id" | "order_id" | "status" | "error" | "message_id" | "created_at" | "updated_at"
>;

export class EmailLog extends Model<EmailLogAttributes, EmailLogCreationAttributes> implements EmailLogAttributes {
  declare id: number;
  declare user_id: number | null;
  declare order_id: number | null;
  declare to_email: string;
  declare template: string;
  declare subject: string;
  declare status: EmailLogStatus;
  declare error: string | null;
  declare message_id: string | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;

  declare user?: import("./User").User;
  declare order?: import("./Order").Order;
}

export function initEmailLog(sequelize: Sequelize) {
  EmailLog.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      order_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      to_email: { type: DataTypes.STRING(190), allowNull: false },
      template: { type: DataTypes.STRING(80), allowNull: false },
      subject: { type: DataTypes.STRING(255), allowNull: false },
      status: {
        type: DataTypes.ENUM("SENT", "FAILED", "SKIPPED"),
        allowNull: false,
        defaultValue: "SENT",
      },
      error: { type: DataTypes.TEXT, allowNull: true },
      message_id: { type: DataTypes.STRING(255), allowNull: true },
    },
    { sequelize, tableName: "email_logs", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return EmailLog;
}
