import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface ActivityLogAttributes {
  id: number;
  user_id: number | null;
  action: string;
  subject_type: string | null;
  subject_id: string | null;
  description: string | null;
  ip: string | null;
  user_agent: string | null;
  properties: Record<string, unknown> | null;
  created_at?: Date;
  updated_at?: Date;
}

export type ActivityLogCreationAttributes = Optional<
  ActivityLogAttributes,
  "id" | "user_id" | "subject_type" | "subject_id" | "description" | "ip" | "user_agent" | "properties" | "created_at" | "updated_at"
>;

export class ActivityLog extends Model<ActivityLogAttributes, ActivityLogCreationAttributes> implements ActivityLogAttributes {
  declare id: number;
  declare user_id: number | null;
  declare action: string;
  declare subject_type: string | null;
  declare subject_id: string | null;
  declare description: string | null;
  declare ip: string | null;
  declare user_agent: string | null;
  declare properties: Record<string, unknown> | null;
  declare readonly created_at: Date;
  declare user?: import("./User").User;
}

export function initActivityLog(sequelize: Sequelize) {
  ActivityLog.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      action: { type: DataTypes.STRING(100), allowNull: false },
      subject_type: { type: DataTypes.STRING(80), allowNull: true },
      subject_id: { type: DataTypes.STRING(50), allowNull: true },
      description: { type: DataTypes.STRING(255), allowNull: true },
      ip: { type: DataTypes.STRING(60), allowNull: true },
      user_agent: { type: DataTypes.STRING(255), allowNull: true },
      properties: { type: DataTypes.JSON, allowNull: true },
    },
    { sequelize, tableName: "activity_logs", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return ActivityLog;
}
