import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface OrderItemAttributes {
  id: number;
  order_id: number;
  product_id: number | null;
  variant_id: number | null;
  product_name: string;
  product_sku: string;
  variant_label: string | null;
  image: string | null;
  unit_price: number;
  quantity: number;
  total_price: number;
  weight: number;
  created_at?: Date;
  updated_at?: Date;
}

export type OrderItemCreationAttributes = Optional<
  OrderItemAttributes,
  "id" | "product_id" | "variant_id" | "variant_label" | "image" | "weight" | "created_at" | "updated_at"
>;

export class OrderItem extends Model<OrderItemAttributes, OrderItemCreationAttributes> implements OrderItemAttributes {
  declare id: number;
  declare order_id: number;
  declare product_id: number | null;
  declare variant_id: number | null;
  declare product_name: string;
  declare product_sku: string;
  declare variant_label: string | null;
  declare image: string | null;
  declare unit_price: number;
  declare quantity: number;
  declare total_price: number;
  declare weight: number;
  declare order?: import("./Order").Order;
}

export function initOrderItem(sequelize: Sequelize) {
  OrderItem.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      variant_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      product_name: { type: DataTypes.STRING(190), allowNull: false },
      product_sku: { type: DataTypes.STRING(100), allowNull: false },
      variant_label: { type: DataTypes.STRING(120), allowNull: true },
      image: { type: DataTypes.STRING(500), allowNull: true },
      unit_price: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
      total_price: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      weight: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
    },
    { sequelize, tableName: "order_items", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return OrderItem;
}
