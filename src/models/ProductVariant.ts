import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface ProductVariantAttributes {
  id: number;
  product_id: number;
  sku: string;
  size: string | null;
  color: string | null;
  color_hex: string | null;
  price: number | null;
  stock: number;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type ProductVariantCreationAttributes = Optional<
  ProductVariantAttributes,
  "id" | "size" | "color" | "color_hex" | "price" | "stock" | "is_active" | "created_at" | "updated_at"
>;

export class ProductVariant extends Model<ProductVariantAttributes, ProductVariantCreationAttributes> implements ProductVariantAttributes {
  declare id: number;
  declare product_id: number;
  declare sku: string;
  declare size: string | null;
  declare color: string | null;
  declare color_hex: string | null;
  declare price: number | null;
  declare stock: number;
  declare is_active: boolean;

  get label(): string {
    return [this.color, this.size].filter(Boolean).join(" / ") || this.sku;
  }
}

export function initProductVariant(sequelize: Sequelize) {
  ProductVariant.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      sku: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      size: { type: DataTypes.STRING(30), allowNull: true },
      color: { type: DataTypes.STRING(60), allowNull: true },
      color_hex: { type: DataTypes.STRING(10), allowNull: true },
      price: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
      stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { sequelize, tableName: "product_variants", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return ProductVariant;
}
