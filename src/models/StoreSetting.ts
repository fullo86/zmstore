import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface StoreSettingAttributes {
  id: number;
  key: string;
  value: string | null;
  group: string;
  created_at?: Date;
  updated_at?: Date;
}

export type StoreSettingCreationAttributes = Optional<StoreSettingAttributes, "id" | "value" | "group" | "created_at" | "updated_at">;

export class StoreSetting extends Model<StoreSettingAttributes, StoreSettingCreationAttributes> implements StoreSettingAttributes {
  declare id: number;
  declare key: string;
  declare value: string | null;
  declare group: string;
}

export function initStoreSetting(sequelize: Sequelize) {
  StoreSetting.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      key: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      value: { type: DataTypes.TEXT, allowNull: true },
      group: { type: DataTypes.STRING(50), allowNull: false, defaultValue: "general" },
    },
    { sequelize, tableName: "store_settings", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return StoreSetting;
}
