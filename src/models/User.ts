import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export type UserStatus = "active" | "inactive" | "banned";

export interface UserAttributes {
  id: number;
  role_id: number;
  name: string;
  email: string;
  password_hash: string;
  phone: string | null;
  avatar: string | null;
  status: UserStatus;
  email_verified_at: Date | null;
  last_login_at: Date | null;
  reset_token_hash: string | null;
  reset_token_expires_at: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export type UserCreationAttributes = Optional<
  UserAttributes,
  | "id" | "phone" | "avatar" | "status" | "email_verified_at" | "last_login_at"
  | "reset_token_hash" | "reset_token_expires_at" | "created_at" | "updated_at"
>;

export class User extends Model<UserAttributes, UserCreationAttributes> implements UserAttributes {
  declare id: number;
  declare role_id: number;
  declare name: string;
  declare email: string;
  declare password_hash: string;
  declare phone: string | null;
  declare avatar: string | null;
  declare status: UserStatus;
  declare email_verified_at: Date | null;
  declare last_login_at: Date | null;
  declare reset_token_hash: string | null;
  declare reset_token_expires_at: Date | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;
  declare role?: import("./Role").Role;
  declare addresses?: import("./UserAddress").UserAddress[];
}

export function initUser(sequelize: Sequelize) {
  User.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      role_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      name: { type: DataTypes.STRING(120), allowNull: false },
      email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
      password_hash: { type: DataTypes.STRING(255), allowNull: false },
      phone: { type: DataTypes.STRING(30), allowNull: true },
      avatar: { type: DataTypes.STRING(500), allowNull: true },
      status: { type: DataTypes.ENUM("active", "inactive", "banned"), allowNull: false, defaultValue: "active" },
      email_verified_at: { type: DataTypes.DATE, allowNull: true },
      last_login_at: { type: DataTypes.DATE, allowNull: true },
      reset_token_hash: { type: DataTypes.STRING(255), allowNull: true },
      reset_token_expires_at: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, tableName: "users", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return User;
}
