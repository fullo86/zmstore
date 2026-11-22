"use strict";

/** Token verifikasi email. Hanya hash SHA-256 yang disimpan, token mentah dikirim via email. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, DATE } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("email_verification_tokens", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: {
        type: BIGINT.UNSIGNED,
        allowNull: false,
        references: { model: "users", key: "id" },
        onDelete: "CASCADE",
        onUpdate: "CASCADE",
      },
      token_hash: { type: STRING(64), allowNull: false, unique: true },
      expires_at: { type: DATE, allowNull: false },
      used_at: { type: DATE, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4",
      collate: "utf8mb4_unicode_ci",
    });

    await queryInterface.addIndex("email_verification_tokens", ["user_id"], {
      name: "email_verification_tokens_user",
    });
    await queryInterface.addIndex("email_verification_tokens", ["expires_at"], {
      name: "email_verification_tokens_expires",
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("email_verification_tokens");
  },
};
