import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface CategoryAttributes {
  id: number;
  parent_id: number | null;
  name: string;
  slug: string;
  image: string | null;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type CategoryCreationAttributes = Optional<
  CategoryAttributes,
  "id" | "parent_id" | "image" | "description" | "display_order" | "is_active" | "created_at" | "updated_at"
>;

export class Category extends Model<CategoryAttributes, CategoryCreationAttributes> implements CategoryAttributes {
  declare id: number;
  declare parent_id: number | null;
  declare name: string;
  declare slug: string;
  declare image: string | null;
  declare description: string | null;
  declare display_order: number;
  declare is_active: boolean;
  declare parent?: Category;
  declare children?: Category[];
}

export function initCategory(sequelize: Sequelize) {
  Category.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      parent_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      slug: { type: DataTypes.STRING(150), allowNull: false, unique: true },
      image: { type: DataTypes.STRING(500), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { sequelize, tableName: "categories", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Category;
}
