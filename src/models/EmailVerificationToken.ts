import { DataTypes, Model, Optional, Sequelize } from "sequelize";

export interface EmailVerificationTokenAttributes {
  id: number;
  user_id: number;
  token_hash: string;
  expires_at: Date;
  used_at: Date | null;
  created_at?: Date;
  updated_at?: Date;
}

export type EmailVerificationTokenCreationAttributes = Optional<
  EmailVerificationTokenAttributes,
  "id" | "used_at" | "created_at" | "updated_at"
>;

export class EmailVerificationToken
  extends Model<EmailVerificationTokenAttributes, EmailVerificationTokenCreationAttributes>
  implements EmailVerificationTokenAttributes
{
  declare id: number;
  declare user_id: number;
  declare token_hash: string;
  declare expires_at: Date;
  declare used_at: Date | null;
  declare readonly created_at: Date;
  declare readonly updated_at: Date;

  declare user?: import("./User").User;
}

export function initEmailVerificationToken(sequelize: Sequelize) {
  EmailVerificationToken.init(
    {
      id: { type: DataTypes.BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
      token_hash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
      expires_at: { type: DataTypes.DATE, allowNull: false },
      used_at: { type: DataTypes.DATE, allowNull: true },
    },
    {
      sequelize,
      tableName: "email_verification_tokens",
      underscored: true,
      timestamps: true,
      createdAt: "created_at",
      updatedAt: "updated_at",
    },
  );
  return EmailVerificationToken;
}
