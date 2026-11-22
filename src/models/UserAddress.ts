import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface UserAddressAttributes {
  id: number;
  user_id: number;
  label: string;
  recipient_name: string;
  phone: string;
  province_id: string | null;
  province_name: string | null;
  city_id: string | null;
  city_name: string | null;
  district_id: string | null;
  district_name: string | null;
  postal_code: string | null;
  address: string;
  is_default: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type UserAddressCreationAttributes = Optional<
  UserAddressAttributes,
  "id" | "label" | "province_id" | "province_name" | "city_id" | "city_name"
  | "district_id" | "district_name" | "postal_code" | "is_default" | "created_at" | "updated_at"
>;

export class UserAddress extends Model<UserAddressAttributes, UserAddressCreationAttributes> implements UserAddressAttributes {
  declare id: number;
  declare user_id: number;
  declare label: string;
  declare recipient_name: string;
  declare phone: string;
  declare province_id: string | null;
  declare province_name: string | null;
  declare city_id: string | null;
  declare city_name: string | null;
  declare district_id: string | null;
  declare district_name: string | null;
  declare postal_code: string | null;
  declare address: string;
  declare is_default: boolean;
}

export function initUserAddress(sequelize: Sequelize) {
  UserAddress.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      label: { type: DataTypes.STRING(60), allowNull: false, defaultValue: "Rumah" },
      recipient_name: { type: DataTypes.STRING(120), allowNull: false },
      phone: { type: DataTypes.STRING(30), allowNull: false },
      province_id: { type: DataTypes.STRING(20), allowNull: true },
      province_name: { type: DataTypes.STRING(120), allowNull: true },
      city_id: { type: DataTypes.STRING(20), allowNull: true },
      city_name: { type: DataTypes.STRING(120), allowNull: true },
      district_id: { type: DataTypes.STRING(20), allowNull: true },
      district_name: { type: DataTypes.STRING(120), allowNull: true },
      postal_code: { type: DataTypes.STRING(10), allowNull: true },
      address: { type: DataTypes.TEXT, allowNull: false },
      is_default: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
    },
    { sequelize, tableName: "user_addresses", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return UserAddress;
}
