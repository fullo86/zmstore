import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface RolePermissionAttributes {
  id: number;
  role_id: number;
  permission_id: number;
  created_at?: Date;
  updated_at?: Date;
}

export type RolePermissionCreationAttributes = Optional<RolePermissionAttributes, "id" | "created_at" | "updated_at">;

export class RolePermission extends Model<RolePermissionAttributes, RolePermissionCreationAttributes> implements RolePermissionAttributes {
  declare id: number;
  declare role_id: number;
  declare permission_id: number;
}

export function initRolePermission(sequelize: Sequelize) {
  RolePermission.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      role_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      permission_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    },
    { sequelize, tableName: "role_permissions", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return RolePermission;
}
