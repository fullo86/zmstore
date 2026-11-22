import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export type ShipmentStatus = "PENDING" | "PICKED_UP" | "IN_TRANSIT" | "DELIVERED" | "FAILED";

export interface ShipmentAttributes {
  id: number;
  order_id: number;
  courier: string;
  service: string | null;
  cost: number;
  tracking_number: string | null;
  status: ShipmentStatus;
  shipped_at: Date | null;
  delivered_at: Date | null;
  destination: Record<string, unknown> | null;
  created_at?: Date;
  updated_at?: Date;
}

export type ShipmentCreationAttributes = Optional<
  ShipmentAttributes,
  "id" | "service" | "cost" | "tracking_number" | "status" | "shipped_at" | "delivered_at" | "destination" | "created_at" | "updated_at"
>;

export class Shipment extends Model<ShipmentAttributes, ShipmentCreationAttributes> implements ShipmentAttributes {
  declare id: number;
  declare order_id: number;
  declare courier: string;
  declare service: string | null;
  declare cost: number;
  declare tracking_number: string | null;
  declare status: ShipmentStatus;
  declare shipped_at: Date | null;
  declare delivered_at: Date | null;
  declare destination: Record<string, unknown> | null;
  declare readonly created_at: Date;
  declare order?: import("./Order").Order;
}

export function initShipment(sequelize: Sequelize) {
  Shipment.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, unique: true },
      courier: { type: DataTypes.STRING(30), allowNull: false },
      service: { type: DataTypes.STRING(80), allowNull: true },
      cost: { type: DataTypes.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      tracking_number: { type: DataTypes.STRING(100), allowNull: true },
      status: {
        type: DataTypes.ENUM("PENDING", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"),
        allowNull: false, defaultValue: "PENDING",
      },
      shipped_at: { type: DataTypes.DATE, allowNull: true },
      delivered_at: { type: DataTypes.DATE, allowNull: true },
      destination: { type: DataTypes.JSON, allowNull: true },
    },
    { sequelize, tableName: "shipments", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Shipment;
}
