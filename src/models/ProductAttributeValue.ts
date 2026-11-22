import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface ProductAttributeValueAttributes {
  id: number;
  product_id: number;
  attribute_id: number;
  value: string;
  sort_order: number;
  created_at?: Date;
  updated_at?: Date;
}

export type ProductAttributeValueCreationAttributes = Optional<
  ProductAttributeValueAttributes,
  "id" | "sort_order" | "created_at" | "updated_at"
>;

export class ProductAttributeValue extends Model<ProductAttributeValueAttributes, ProductAttributeValueCreationAttributes> implements ProductAttributeValueAttributes {
  declare id: number;
  declare product_id: number;
  declare attribute_id: number;
  declare value: string;
  declare sort_order: number;
  declare attribute?: import("./ProductAttribute").ProductAttribute;
}

export function initProductAttributeValue(sequelize: Sequelize) {
  ProductAttributeValue.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      attribute_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      value: { type: DataTypes.STRING(190), allowNull: false },
      sort_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    },
    { sequelize, tableName: "product_attribute_values", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return ProductAttributeValue;
}
