import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface ReviewAttributes {
  id: number;
  product_id: number;
  user_id: number;
  order_item_id: number | null;
  rating: number;
  title: string | null;
  comment: string | null;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at?: Date;
  updated_at?: Date;
}

export type ReviewCreationAttributes = Optional<
  ReviewAttributes,
  "id" | "order_item_id" | "title" | "comment" | "status" | "admin_note" | "created_at" | "updated_at"
>;

export class Review extends Model<ReviewAttributes, ReviewCreationAttributes> implements ReviewAttributes {
  declare id: number;
  declare product_id: number;
  declare user_id: number;
  declare order_item_id: number | null;
  declare rating: number;
  declare title: string | null;
  declare comment: string | null;
  declare status: "pending" | "approved" | "rejected";
  declare admin_note: string | null;
  declare readonly created_at: Date;
  declare user?: import("./User").User;
  declare product?: import("./Product").Product;
}

export function initReview(sequelize: Sequelize) {
  Review.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      order_item_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
      rating: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 5 },
      title: { type: DataTypes.STRING(150), allowNull: true },
      comment: { type: DataTypes.TEXT, allowNull: true },
      status: { type: DataTypes.ENUM("pending", "approved", "rejected"), allowNull: false, defaultValue: "pending" },
      admin_note: { type: DataTypes.STRING(255), allowNull: true },
    },
    { sequelize, tableName: "reviews", underscored: true, timestamps: true, createdAt: "created_at", updatedAt: "updated_at" },
  );
  return Review;
}
