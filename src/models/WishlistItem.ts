import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface WishlistItemAttributes {
  id: number;
  wishlist_id: number;
  product_id: number;
  created_at?: Date;
  updated_at?: Date;
}

export type WishlistItemCreationAttributes = Optional<WishlistItemAttributes, "id" | "created_at" | "updated_at">;

export class WishlistItem extends Model<WishlistItemAttributes, WishlistItemCreationAttributes> implements WishlistItemAttributes {
  declare id: number;
  declare wishlist_id: number;
  declare product_id: number;
  declare product?: import("./Product").Product;
}

export function initWishlistItem(sequelize: Sequelize) {
  WishlistItem.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      wishlist_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    },
    { sequelize, tableName: "wishlist_items", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return WishlistItem;
}
