import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export type BannerPosition = "hero" | "promo" | "popup";

export interface BannerAttributes {
  id: number;
  title: string;
  subtitle: string | null;
  description: string | null;
  image: string;
  mobile_image: string | null;
  cta_text: string | null;
  cta_url: string | null;
  badge: string | null;
  position: BannerPosition;
  background_color: string | null;
  display_order: number;
  is_active: boolean;
  starts_at: Date | null;
  expires_at: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export type BannerCreationAttributes = Optional<
  BannerAttributes,
  "id" | "subtitle" | "description" | "mobile_image" | "cta_text" | "cta_url" | "badge"
  | "position" | "background_color" | "display_order" | "is_active" | "starts_at" | "expires_at"
  | "created_at" | "updated_at"
>;

export class Banner extends Model<BannerAttributes, BannerCreationAttributes> implements BannerAttributes {
  declare id: number;
  declare title: string;
  declare subtitle: string | null;
  declare description: string | null;
  declare image: string;
  declare mobile_image: string | null;
  declare cta_text: string | null;
  declare cta_url: string | null;
  declare badge: string | null;
  declare position: BannerPosition;
  declare background_color: string | null;
  declare display_order: number;
  declare is_active: boolean;
  declare starts_at: Date | null;
  declare expires_at: Date | null;
}

export function initBanner(sequelize: Sequelize) {
  Banner.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      title: { type: DataTypes.STRING(190), allowNull: false },
      subtitle: { type: DataTypes.STRING(255), allowNull: true },
      description: { type: DataTypes.TEXT, allowNull: true },
      image: { type: DataTypes.STRING(500), allowNull: false },
      mobile_image: { type: DataTypes.STRING(500), allowNull: true },
      cta_text: { type: DataTypes.STRING(60), allowNull: true },
      cta_url: { type: DataTypes.STRING(500), allowNull: true },
      badge: { type: DataTypes.STRING(60), allowNull: true },
      position: { type: DataTypes.ENUM("hero", "promo", "popup"), allowNull: false, defaultValue: "hero" },
      background_color: { type: DataTypes.STRING(20), allowNull: true },
      display_order: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
      starts_at: { type: DataTypes.DATE, allowNull: true },
      expires_at: { type: DataTypes.DATE, allowNull: true },
    },
    { sequelize, tableName: "banners", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Banner;
}
