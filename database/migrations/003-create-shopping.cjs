"use strict";

/** Shopping: carts, cart items, wishlists. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, DATE, INTEGER } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("carts", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: true, unique: true,
        references: { model: "users", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      session_token: { type: STRING(64), allowNull: true, unique: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["user_id"] }, { fields: ["session_token"] }],
    });

    await queryInterface.createTable("cart_items", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      cart_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "carts", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "products", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      variant_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "product_variants", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      quantity: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 1 },
      unit_price: { type: Sequelize.DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["cart_id"] }, { fields: ["product_id"] }, { unique: true, fields: ["cart_id", "product_id", "variant_id"] }],
    });

    await queryInterface.createTable("wishlists", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: false, unique: true,
        references: { model: "users", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      ...timestamps,
    }, { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" });

    await queryInterface.createTable("wishlist_items", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      wishlist_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "wishlists", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "products", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ unique: true, fields: ["wishlist_id", "product_id"] }],
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("wishlist_items");
    await queryInterface.dropTable("wishlists");
    await queryInterface.dropTable("cart_items");
    await queryInterface.dropTable("carts");
  },
};
