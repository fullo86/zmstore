"use strict";

/** Reviews, newsletter, inventory ledger, settings and audit logs. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, TEXT, BOOLEAN, DATE, INTEGER, ENUM, JSON } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("reviews", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "products", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "users", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      order_item_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "order_items", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      rating: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 5 },
      title: { type: STRING(150), allowNull: true },
      comment: { type: TEXT, allowNull: true },
      status: { type: ENUM("pending", "approved", "rejected"), allowNull: false, defaultValue: "pending" },
      admin_note: { type: STRING(255), allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [
        { fields: ["product_id"] }, { fields: ["user_id"] }, { fields: ["status"] },
        { unique: true, fields: ["product_id", "user_id", "order_item_id"] },
      ],
    });

    await queryInterface.createTable("newsletter_subscribers", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      email: { type: STRING(190), allowNull: false, unique: true },
      is_active: { type: BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    }, { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" });

    await queryInterface.createTable("inventory_transactions", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "products", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      variant_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "product_variants", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      type: { type: ENUM("in", "out", "adjustment"), allowNull: false },
      quantity: { type: INTEGER, allowNull: false },
      stock_before: { type: INTEGER, allowNull: false, defaultValue: 0 },
      stock_after: { type: INTEGER, allowNull: false, defaultValue: 0 },
      reference: { type: STRING(100), allowNull: true },
      note: { type: STRING(255), allowNull: true },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "users", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["product_id"] }, { fields: ["type"] }, { fields: ["created_at"] }],
    });

    await queryInterface.createTable("store_settings", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      key: { type: STRING(100), allowNull: false, unique: true },
      value: { type: TEXT, allowNull: true },
      group: { type: STRING(50), allowNull: false, defaultValue: "general" },
      ...timestamps,
    }, { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" });

    await queryInterface.createTable("activity_logs", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "users", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      action: { type: STRING(100), allowNull: false },
      subject_type: { type: STRING(80), allowNull: true },
      subject_id: { type: STRING(50), allowNull: true },
      description: { type: STRING(255), allowNull: true },
      ip: { type: STRING(60), allowNull: true },
      user_agent: { type: STRING(255), allowNull: true },
      properties: { type: JSON, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["user_id"] }, { fields: ["action"] }, { fields: ["created_at"] }],
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("activity_logs");
    await queryInterface.dropTable("store_settings");
    await queryInterface.dropTable("inventory_transactions");
    await queryInterface.dropTable("newsletter_subscribers");
    await queryInterface.dropTable("reviews");
  },
};
