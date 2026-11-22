import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface NewsletterSubscriberAttributes {
  id: number;
  email: string;
  is_active: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export type NewsletterSubscriberCreationAttributes = Optional<NewsletterSubscriberAttributes, "id" | "is_active" | "created_at" | "updated_at">;

export class NewsletterSubscriber extends Model<NewsletterSubscriberAttributes, NewsletterSubscriberCreationAttributes> implements NewsletterSubscriberAttributes {
  declare id: number;
  declare email: string;
  declare is_active: boolean;
}

export function initNewsletterSubscriber(sequelize: Sequelize) {
  NewsletterSubscriber.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      email: { type: DataTypes.STRING(190), allowNull: false, unique: true },
      is_active: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    { sequelize, tableName: "newsletter_subscribers", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return NewsletterSubscriber;
}
