import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface CartAttributes {
  id: number;
  user_id: number | null;
  session_token: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export type CartCreationAttributes = Optional<CartAttributes, "id" | "user_id" | "session_token" | "created_at" | "updated_at">;

export class Cart extends Model<CartAttributes, CartCreationAttributes> implements CartAttributes {
  declare id: number;
  declare user_id: number | null;
  declare session_token: string | null;
  declare items?: import("./CartItem").CartItem[];
}

export function initCart(sequelize: Sequelize) {
  Cart.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true, unique: true },
      session_token: { type: DataTypes.STRING(64), allowNull: true, unique: true },
    },
    { sequelize, tableName: "carts", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Cart;
}
