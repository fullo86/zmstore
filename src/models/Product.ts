import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export type ProductStatus = "draft" | "active" | "archived";

export interface ProductAttributes {
  id: number;
  category_id: number | null;
  brand_id: number | null;
  name: string;
  slug: string;
  sku: string;
  short_description: string | null;
  description: string | null;
  price: number;
  sale_price: number | null;
  weight: number;
  stock: number;
  is_featured: boolean;
  status: ProductStatus;
  rating_avg: number;
  review_count: number;
  sold_count: number;
  meta_title: string | null;
  meta_description: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export type ProductCreationAttributes = Optional<
  ProductAttributes,
  | "id" | "category_id" | "brand_id" | "short_description" | "description" | "sale_price"
  | "weight" | "stock" | "is_featured" | "status" | "rating_avg" | "review_count" | "sold_count"
  | "meta_title" | "meta_description" | "created_at" | "updated_at"
>;

export class Product extends Model<ProductAttributes, ProductCreationAttributes> implements ProductAttributes {
  declare id: number;
  declare category_id: number | null;
  declare brand_id: number | null;
  declare name: string;
  declare slug: string;
  declare sku: string;
  declare short_description: string | null;
  declare description: string | null;
  declare price: number;
  declare sale_price: number | null;
  declare weight: number;
  declare stock: number;
  declare is_featured: boolean;
  declare status: ProductStatus;
  declare rating_avg: number;
  declare review_count: number;
  declare sold_count: number;
  declare meta_title: string | null;
  declare meta_description: string | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;

  declare category?: import("./Category").Category;
  declare brand?: import("./Brand").Brand;
  declare images?: import("./ProductImage").ProductImage[];
  declare variants?: import("./ProductVariant").ProductVariant[];
  declare attributeValues?: import("./ProductAttributeValue").ProductAttributeValue[];

  /** Harga efektif yang dipakai storefront & checkout (server-side). */
  get effectivePrice(): number {
    return this.sale_price != null && Number(this.sale_price) < Number(this.price)
      ? Number(this.sale_price)
      : Number(this.price);
  }

  get discountPercent(): number {
    const price = Number(this.price);
    if (!price || this.sale_price == null || Number(this.sale_price) >= price) return 0;
    return Math.round(((price - Number(this.sale_price)) / price) * 100);
  }
}

export function initProduct(sequelize: Sequelize) {
  Product.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      category_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      brand_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      name: { type: DataTypes.STRING(190), allowNull: false },
      slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
      sku: { type: DataTypes.STRING(80), allowNull: false, unique: true },
      short_description: { type: DataTypes.STRING(500), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      price: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      sale_price: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
      weight: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 500 },
      stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      is_featured: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      status: { type: DataTypes.ENUM("draft", "active", "archived"), allowNull: false, defaultValue: "active" },
      rating_avg: { type: DataTypes.DECIMAL(3, 2), allowNull: false, defaultValue: 0 },
      review_count: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      sold_count: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      meta_title: { type: DataTypes.STRING(190), allowNull: true },
      meta_description: { type: DataTypes.STRING(320), allowNull: true },
    },
    { sequelize, tableName: "products", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Product;
}
