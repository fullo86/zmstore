import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface ProductAttributeAttributes {
  id: number;
  name: string;
  slug: string;
  type: "select" | "text" | "number";
  created_at?: Date;
  updated_at?: Date;
}

export type ProductAttributeCreationAttributes = Optional<
  ProductAttributeAttributes,
  "id" | "type" | "created_at" | "updated_at"
>;

export class ProductAttribute extends Model<ProductAttributeAttributes, ProductAttributeCreationAttributes> implements ProductAttributeAttributes {
  declare id: number;
  declare name: string;
  declare slug: string;
  declare type: "select" | "text" | "number";
}

export function initProductAttribute(sequelize: Sequelize) {
  ProductAttribute.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      slug: { type: DataTypes.STRING(60), allowNull: false, unique: true },
      type: { type: DataTypes.ENUM("select", "text", "number"), allowNull: false, defaultValue: "select" },
    },
    { sequelize, tableName: "product_attributes", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return ProductAttribute;
}
