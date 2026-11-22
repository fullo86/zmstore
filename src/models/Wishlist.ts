import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface WishlistAttributes {
  id: number;
  user_id: number;
  created_at?: Date;
  updated_at?: Date;
}

export type WishlistCreationAttributes = Optional<WishlistAttributes, "id" | "created_at" | "updated_at">;

export class Wishlist extends Model<WishlistAttributes, WishlistCreationAttributes> implements WishlistAttributes {
  declare id: number;
  declare user_id: number;
  declare items?: import("./WishlistItem").WishlistItem[];
}

export function initWishlist(sequelize: Sequelize) {
  Wishlist.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true },
    },
    { sequelize, tableName: "wishlists", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Wishlist;
}
