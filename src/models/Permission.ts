import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface PermissionAttributes {
  id: number;
  name: string;
  label: string;
  group: string;
  created_at?: Date;
  updated_at?: Date;
}

export type PermissionCreationAttributes = Optional<PermissionAttributes, "id" | "group" | "created_at" | "updated_at">;

export class Permission extends Model<PermissionAttributes, PermissionCreationAttributes> implements PermissionAttributes {
  declare id: number;
  declare name: string;
  declare label: string;
  declare group: string;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
}

export function initPermission(sequelize: Sequelize) {
  Permission.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      label: { type: DataTypes.STRING(150), allowNull: false },
      group: { type: DataTypes.STRING(50), allowNull: false, defaultValue: "general" },
    },
    { sequelize, tableName: "permissions", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Permission;
}
