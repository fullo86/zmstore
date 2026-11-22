import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface ShippingServiceAttributes {
  id: number;
  origin_id: string | null;
  destination_id: string | null;
  courier: string;
  service: string;
  description: string | null;
  cost: number;
  etd: string | null;
  weight: number;
  source: string;
  fetched_at: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export type ShippingServiceCreationAttributes = Optional<
  ShippingServiceAttributes,
  "id" | "origin_id" | "destination_id" | "description" | "cost" | "etd" | "weight" | "source" | "fetched_at" | "created_at" | "updated_at"
>;

export class ShippingService extends Model<ShippingServiceAttributes, ShippingServiceCreationAttributes> implements ShippingServiceAttributes {
  declare id: number;
  declare origin_id: string | null;
  declare destination_id: string | null;
  declare courier: string;
  declare service: string;
  declare description: string | null;
  declare cost: number;
  declare etd: string | null;
  declare weight: number;
  declare source: string;
  declare fetched_at: Date | null;
}

export function initShippingService(sequelize: Sequelize) {
  ShippingService.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      origin_id: { type: DataTypes.STRING(30), allowNull: true },
      destination_id: { type: DataTypes.STRING(30), allowNull: true },
      courier: { type: DataTypes.STRING(30), allowNull: false },
      service: { type: DataTypes.STRING(80), allowNull: false },
      description: { type: DataTypes.STRING(190), allowNull: true },
      cost: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      etd: { type: DataTypes.STRING(50), allowNull: true },
      weight: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      source: { type: DataTypes.STRING(30), allowNull: false, defaultValue: "rajaongkir" },
      fetched_at: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, tableName: "shipping_services", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return ShippingService;
}
