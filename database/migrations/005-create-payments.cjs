"use strict";

/** Midtrans payments, raw notifications and refunds. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, TEXT, DATE, DECIMAL, ENUM, JSON } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("payments", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "orders", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      provider: { type: STRING(30), allowNull: false, defaultValue: "midtrans" },
      payment_type: { type: STRING(40), allowNull: true },
      method_label: { type: STRING(80), allowNull: true },
      bank: { type: STRING(30), allowNull: true },
      va_number: { type: STRING(60), allowNull: true },
      bill_key: { type: STRING(60), allowNull: true },
      biller_code: { type: STRING(60), allowNull: true },
      store: { type: STRING(40), allowNull: true },
      payment_code: { type: STRING(60), allowNull: true },
      qr_string: { type: TEXT, allowNull: true },
      qr_url: { type: STRING(500), allowNull: true },
      deeplink_url: { type: STRING(1000), allowNull: true },
      provider_order_id: { type: STRING(80), allowNull: true, unique: true },
      transaction_id: { type: STRING(100), allowNull: true, unique: true },
      transaction_status: { type: STRING(40), allowNull: true },
      status: {
        type: ENUM("PENDING", "PAID", "FAILED", "EXPIRED", "CANCELLED", "REFUNDED"),
        allowNull: false, defaultValue: "PENDING",
      },
      gross_amount: { type: DECIMAL(15, 2), allowNull: false },
      fraud_status: { type: STRING(30), allowNull: true },
      expiry_time: { type: DATE, allowNull: true },
      paid_at: { type: DATE, allowNull: true },
      raw_response: { type: JSON, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["order_id"] }, { fields: ["status"] }, { fields: ["transaction_id"] }],
    });

    await queryInterface.createTable("payment_notifications", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      payment_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "payments", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      order_id: { type: STRING(50), allowNull: false },
      transaction_id: { type: STRING(100), allowNull: true },
      transaction_status: { type: STRING(40), allowNull: true },
      status_code: { type: STRING(10), allowNull: true },
      gross_amount: { type: DECIMAL(15, 2), allowNull: true },
      signature_key: { type: STRING(255), allowNull: true },
      raw_body: { type: JSON, allowNull: true },
      is_processed: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      processed_at: { type: DATE, allowNull: true },
      note: { type: STRING(255), allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["order_id"] }, { fields: ["transaction_id"] }, { fields: ["is_processed"] }],
    });

    await queryInterface.createTable("refunds", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      payment_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "payments", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      order_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "orders", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      amount: { type: DECIMAL(15, 2), allowNull: false },
      reason: { type: STRING(255), allowNull: true },
      status: { type: ENUM("REQUESTED", "APPROVED", "REJECTED", "FAILED"), allowNull: false, defaultValue: "REQUESTED" },
      midtrans_refund_id: { type: STRING(100), allowNull: true },
      raw_response: { type: JSON, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["payment_id"] }, { fields: ["order_id"] }],
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("refunds");
    await queryInterface.dropTable("payment_notifications");
    await queryInterface.dropTable("payments");
  },
};
