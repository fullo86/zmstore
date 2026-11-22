"use strict";

/** Shipping rate cache and order shipments. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, DATE, DECIMAL, ENUM, JSON } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("shipping_services", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      origin_id: { type: STRING(30), allowNull: true },
      destination_id: { type: STRING(30), allowNull: true },
      courier: { type: STRING(30), allowNull: false },
      service: { type: STRING(80), allowNull: false },
      description: { type: STRING(190), allowNull: true },
      cost: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      etd: { type: STRING(50), allowNull: true },
      weight: { type: Sequelize.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      source: { type: STRING(30), allowNull: false, defaultValue: "rajaongkir" },
      fetched_at: { type: DATE, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [
        { fields: ["destination_id"] }, { fields: ["courier"] },
        { fields: ["origin_id", "destination_id", "weight"] },
      ],
    });

    await queryInterface.createTable("shipments", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      order_id: {
        type: BIGINT.UNSIGNED, allowNull: false, unique: true,
        references: { model: "orders", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      courier: { type: STRING(30), allowNull: false },
      service: { type: STRING(80), allowNull: true },
      cost: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      tracking_number: { type: STRING(100), allowNull: true },
      status: { type: ENUM("PENDING", "PICKED_UP", "IN_TRANSIT", "DELIVERED", "FAILED"), allowNull: false, defaultValue: "PENDING" },
      shipped_at: { type: DATE, allowNull: true },
      delivered_at: { type: DATE, allowNull: true },
      destination: { type: JSON, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["tracking_number"] }, { fields: ["status"] }],
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("shipments");
    await queryInterface.dropTable("shipping_services");
  },
};
