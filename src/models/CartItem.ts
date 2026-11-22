import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface CartItemAttributes {
  id: number;
  cart_id: number;
  product_id: number;
  variant_id: number | null;
  quantity: number;
  unit_price: number;
  created_at?: Date;
  updated_at?: Date;
}

export type CartItemCreationAttributes = Optional<CartItemAttributes, "id" | "variant_id" | "quantity" | "unit_price" | "created_at" | "updated_at">;

export class CartItem extends Model<CartItemAttributes, CartItemCreationAttributes> implements CartItemAttributes {
  declare id: number;
  declare cart_id: number;
  declare product_id: number;
  declare variant_id: number | null;
  declare quantity: number;
  declare unit_price: number;
  declare product?: import("./Product").Product;
  declare variant?: import("./ProductVariant").ProductVariant;
}

export function initCartItem(sequelize: Sequelize) {
  CartItem.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      cart_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      variant_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      quantity: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      unit_price: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
    },
    { sequelize, tableName: "cart_items", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return CartItem;
}
