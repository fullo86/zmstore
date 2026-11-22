import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface ProductImageAttributes {
  id: number;
  product_id: number;
  url: string;
  alt: string | null;
  is_primary: boolean;
  sort_order: number;
  created_at?: Date;
  updated_at?: Date;
}

export type ProductImageCreationAttributes = Optional<
  ProductImageAttributes,
  "id" | "alt" | "is_primary" | "sort_order" | "created_at" | "updated_at"
>;

export class ProductImage extends Model<ProductImageAttributes, ProductImageCreationAttributes> implements ProductImageAttributes {
  declare id: number;
  declare product_id: number;
  declare url: string;
  declare alt: string | null;
  declare is_primary: boolean;
  declare sort_order: number;
}

export function initProductImage(sequelize: Sequelize) {
  ProductImage.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      url: { type: DataTypes.STRING(500), allowNull: false },
      alt: { type: DataTypes.STRING(190), allowNull: true },
      is_primary: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { sequelize, tableName: "product_images", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return ProductImage;
}
