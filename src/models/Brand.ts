import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface BrandAttributes {
  id: number;
  name: string;
  slug: string;
  logo: string | null;
  description: string | null;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type BrandCreationAttributes = Optional<
  BrandAttributes,
  "id" | "logo" | "description" | "is_active" | "created_at" | "updated_at"
>;

export class Brand extends Model<BrandAttributes, BrandCreationAttributes> implements BrandAttributes {
  declare id: number;
  declare name: string;
  declare slug: string;
  declare logo: string | null;
  declare description: string | null;
  declare is_active: boolean;
}

export function initBrand(sequelize: Sequelize) {
  Brand.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(120), allowNull: false },
      slug: { type: DataTypes.STRING(150), allowNull: false, unique: true },
      logo: { type: DataTypes.STRING(500), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { sequelize, tableName: "brands", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Brand;
}
