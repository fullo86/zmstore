import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface RoleAttributes {
  id: number;
  name: string;
  label: string;
  description: string | null;
  is_system: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type RoleCreationAttributes = Optional<RoleAttributes, "id" | "description" | "is_system" | "created_at" | "updated_at">;

export class Role extends Model<RoleAttributes, RoleCreationAttributes> implements RoleAttributes {
  declare id: number;
  declare name: string;
  declare label: string;
  declare description: string | null;
  declare is_system: boolean;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
  declare permissions?: import("./Permission").Permission[];
}

export function initRole(sequelize: Sequelize) {
  Role.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: DataTypes.STRING(50), allowNull: false, unique: true },
      label: { type: DataTypes.STRING(100), allowNull: false },
      description: { type: DataTypes.STRING(255), allowNull: true },
      is_system: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { sequelize, tableName: "roles", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Role;
}
