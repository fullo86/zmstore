import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface OrderStatusHistoryAttributes {
  id: number;
  order_id: number;
  status: string;
  note: string | null;
  changed_by: number | null;
  created_at?: Date;
  updated_at?: Date;
}

export type OrderStatusHistoryCreationAttributes = Optional<
  OrderStatusHistoryAttributes,
  "id" | "note" | "changed_by" | "created_at" | "updated_at"
>;

export class OrderStatusHistory extends Model<OrderStatusHistoryAttributes, OrderStatusHistoryCreationAttributes> implements OrderStatusHistoryAttributes {
  declare id: number;
  declare order_id: number;
  declare status: string;
  declare note: string | null;
  declare changed_by: number | null;
  declare readonly created_at: Date;
}

export function initOrderStatusHistory(sequelize: Sequelize) {
  OrderStatusHistory.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      status: { type: DataTypes.STRING(30), allowNull: false },
      note: { type: DataTypes.STRING(255), allowNull: true },
      changed_by: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    },
    { sequelize, tableName: "order_status_histories", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return OrderStatusHistory;
}
