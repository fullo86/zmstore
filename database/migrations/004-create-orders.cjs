"use strict";

/** Orders with immutable snapshots for customer, address and product data. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, TEXT, DATE, DECIMAL, INTEGER, ENUM, JSON } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("orders", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_number: { type: STRING(40), allowNull: false, unique: true },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "users", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      status: {
        type: ENUM("PENDING", "PROCESSING", "PACKED", "SHIPPED", "DELIVERED", "COMPLETED", "CANCELLED"),
        allowNull: false, defaultValue: "PENDING",
      },
      payment_status: {
        type: ENUM("UNPAID", "PENDING", "PAID", "FAILED", "EXPIRED", "CANCELLED", "REFUNDED"),
        allowNull: false, defaultValue: "UNPAID",
      },
      customer_name: { type: STRING(120), allowNull: false },
      customer_email: { type: STRING(190), allowNull: false },
      customer_phone: { type: STRING(30), allowNull: false },
      shipping_address: { type: JSON, allowNull: false },
      shipping_method: { type: ENUM("courier", "pickup"), allowNull: false, defaultValue: "courier" },
      shipping_courier: { type: STRING(30), allowNull: true },
      shipping_service: { type: STRING(80), allowNull: true },
      shipping_etd: { type: STRING(50), allowNull: true },
      shipping_cost: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      subtotal: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      discount: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      tax: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      grand_total: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      weight: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      // FK to coupons is added in the promotions migration (coupons table is created later).
      coupon_id: { type: BIGINT.UNSIGNED, allowNull: true },
      coupon_code: { type: STRING(50), allowNull: true },
      notes: { type: TEXT, allowNull: true },
      paid_at: { type: DATE, allowNull: true },
      expires_at: { type: DATE, allowNull: true },
      completed_at: { type: DATE, allowNull: true },
      cancelled_at: { type: DATE, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [
        { fields: ["user_id"] }, { fields: ["status"] }, { fields: ["payment_status"] },
        { fields: ["created_at"] }, { fields: ["customer_email"] },
      ],
    });

    await queryInterface.createTable("order_items", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "orders", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "products", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      variant_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "product_variants", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      product_name: { type: STRING(190), allowNull: false },
      product_sku: { type: STRING(100), allowNull: false },
      variant_label: { type: STRING(120), allowNull: true },
      image: { type: STRING(500), allowNull: true },
      unit_price: { type: DECIMAL(15, 2), allowNull: false },
      quantity: { type: INTEGER.UNSIGNED, allowNull: false },
      total_price: { type: DECIMAL(15, 2), allowNull: false },
      weight: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["order_id"] }, { fields: ["product_id"] }],
    });

    await queryInterface.createTable("order_status_histories", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "orders", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      status: { type: STRING(30), allowNull: false },
      note: { type: STRING(255), allowNull: true },
      changed_by: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "users", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["order_id"] }],
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("order_status_histories");
    await queryInterface.dropTable("order_items");
    await queryInterface.dropTable("orders");
  },
};
