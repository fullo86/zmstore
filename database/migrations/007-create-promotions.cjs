"use strict";

/** Coupons, usage tracking and storefront banners. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, TEXT, BOOLEAN, DATE, DECIMAL, INTEGER, ENUM } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("coupons", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      code: { type: STRING(50), allowNull: false, unique: true },
      description: { type: STRING(255), allowNull: true },
      discount_type: { type: ENUM("percentage", "fixed"), allowNull: false, defaultValue: "percentage" },
      value: { type: DECIMAL(15, 2), allowNull: false },
      min_purchase: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      max_discount: { type: DECIMAL(15, 2), allowNull: true },
      usage_limit: { type: INTEGER.UNSIGNED, allowNull: true },
      used_count: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      per_customer_limit: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      starts_at: { type: DATE, allowNull: true },
      expires_at: { type: DATE, allowNull: true },
      is_active: { type: BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["is_active"] }, { fields: ["expires_at"] }],
    });

    await queryInterface.createTable("coupon_usages", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      coupon_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "coupons", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "users", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      order_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "orders", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      discount_amount: { type: DECIMAL(15, 2), allowNull: false },
      used_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [
        { fields: ["coupon_id"] }, { fields: ["user_id"] },
        { unique: true, fields: ["coupon_id", "order_id"] },
      ],
    });

    await queryInterface.createTable("banners", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      title: { type: STRING(190), allowNull: false },
      subtitle: { type: STRING(255), allowNull: true },
      description: { type: TEXT, allowNull: true },
      image: { type: STRING(500), allowNull: false },
      mobile_image: { type: STRING(500), allowNull: true },
      cta_text: { type: STRING(60), allowNull: true },
      cta_url: { type: STRING(500), allowNull: true },
      badge: { type: STRING(60), allowNull: true },
      position: { type: ENUM("hero", "promo", "popup"), allowNull: false, defaultValue: "hero" },
      background_color: { type: STRING(20), allowNull: true },
      display_order: { type: INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: BOOLEAN, allowNull: false, defaultValue: true },
      starts_at: { type: DATE, allowNull: true },
      expires_at: { type: DATE, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["position"] }, { fields: ["is_active"] }],
    });

    // Deferred FK from orders.
    await queryInterface.addConstraint("orders", {
      fields: ["coupon_id"],
      type: "foreign key",
      name: "orders_coupon_id_fk",
      references: { table: "coupons", field: "id" },
      onDelete: "SET NULL",
      onUpdate: "CASCADE",
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint("orders", "orders_coupon_id_fk");
    await queryInterface.dropTable("banners");
    await queryInterface.dropTable("coupon_usages");
    await queryInterface.dropTable("coupons");
  },
};
