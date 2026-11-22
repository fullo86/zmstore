import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface InventoryTransactionAttributes {
  id: number;
  product_id: number;
  variant_id: number | null;
  type: "in" | "out" | "adjustment";
  quantity: number;
  stock_before: number;
  stock_after: number;
  reference: string | null;
  note: string | null;
  user_id: number | null;
  created_at?: Date;
  updated_at?: Date;
}

export type InventoryTransactionCreationAttributes = Optional<
  InventoryTransactionAttributes,
  "id" | "variant_id" | "reference" | "note" | "user_id" | "created_at" | "updated_at"
>;

export class InventoryTransaction extends Model<InventoryTransactionAttributes, InventoryTransactionCreationAttributes> implements InventoryTransactionAttributes {
  declare id: number;
  declare product_id: number;
  declare variant_id: number | null;
  declare type: "in" | "out" | "adjustment";
  declare quantity: number;
  declare stock_before: number;
  declare stock_after: number;
  declare reference: string | null;
  declare note: string | null;
  declare user_id: number | null;
  declare readonly created_at: Date;
  declare product?: import("./Product").Product;
  declare user?: import("./User").User;
}

export function initInventoryTransaction(sequelize: Sequelize) {
  InventoryTransaction.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      variant_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      type: { type: DataTypes.ENUM("in", "out", "adjustment"), allowNull: false },
      quantity: { type: DataTypes.INTEGER, allowNull: false },
      stock_before: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      stock_after: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      reference: { type: DataTypes.STRING(100), allowNull: true },
      note: { type: DataTypes.STRING(255), allowNull: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    },
    { sequelize, tableName: "inventory_transactions", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return InventoryTransaction;
}
