"use strict";

/** Catalog: categories, brands, products, images, variants, attributes. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, TEXT, BOOLEAN, DATE, DECIMAL, INTEGER, ENUM } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("categories", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      parent_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "categories", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      name: { type: STRING(120), allowNull: false },
      slug: { type: STRING(150), allowNull: false, unique: true },
      image: { type: STRING(500), allowNull: true },
      description: { type: TEXT, allowNull: true },
      display_order: { type: INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["parent_id"] }, { fields: ["is_active"] }],
    });

    await queryInterface.createTable("brands", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: STRING(120), allowNull: false },
      slug: { type: STRING(150), allowNull: false, unique: true },
      logo: { type: STRING(500), allowNull: true },
      description: { type: TEXT, allowNull: true },
      is_active: { type: BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    }, { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" });

    await queryInterface.createTable("products", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      category_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "categories", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      brand_id: {
        type: BIGINT.UNSIGNED, allowNull: true,
        references: { model: "brands", key: "id" }, onDelete: "SET NULL", onUpdate: "CASCADE",
      },
      name: { type: STRING(190), allowNull: false },
      slug: { type: STRING(220), allowNull: false, unique: true },
      sku: { type: STRING(80), allowNull: false, unique: true },
      short_description: { type: STRING(500), allowNull: true },
      description: { type: TEXT, allowNull: true },
      price: { type: DECIMAL(15, 2), allowNull: false, defaultValue: 0 },
      sale_price: { type: DECIMAL(15, 2), allowNull: true },
      weight: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 500, comment: "gram" },
      stock: { type: INTEGER, allowNull: false, defaultValue: 0 },
      is_featured: { type: BOOLEAN, allowNull: false, defaultValue: false },
      status: { type: ENUM("draft", "active", "archived"), allowNull: false, defaultValue: "active" },
      rating_avg: { type: DECIMAL(3, 2), allowNull: false, defaultValue: 0 },
      review_count: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      sold_count: { type: INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 },
      meta_title: { type: STRING(190), allowNull: true },
      meta_description: { type: STRING(320), allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [
        { fields: ["category_id"] }, { fields: ["brand_id"] }, { fields: ["status"] },
        { fields: ["is_featured"] }, { fields: ["price"] }, { fields: ["sold_count"] },
        { fields: ["created_at"] },
      ],
    });

    await queryInterface.createTable("product_images", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "products", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      url: { type: STRING(500), allowNull: false },
      alt: { type: STRING(190), allowNull: true },
      is_primary: { type: BOOLEAN, allowNull: false, defaultValue: false },
      sort_order: { type: INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["product_id"] }, { fields: ["is_primary"] }],
    });

    await queryInterface.createTable("product_variants", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "products", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      sku: { type: STRING(100), allowNull: false, unique: true },
      size: { type: STRING(30), allowNull: true },
      color: { type: STRING(60), allowNull: true },
      color_hex: { type: STRING(10), allowNull: true },
      price: { type: DECIMAL(15, 2), allowNull: true },
      stock: { type: INTEGER, allowNull: false, defaultValue: 0 },
      is_active: { type: BOOLEAN, allowNull: false, defaultValue: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["product_id"] }, { fields: ["size"] }, { fields: ["color"] }],
    });

    await queryInterface.createTable("product_attributes", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: STRING(60), allowNull: false, unique: true },
      slug: { type: STRING(60), allowNull: false, unique: true },
      type: { type: ENUM("select", "text", "number"), allowNull: false, defaultValue: "select" },
      ...timestamps,
    }, { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" });

    await queryInterface.createTable("product_attribute_values", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      product_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "products", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      attribute_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "product_attributes", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      value: { type: STRING(190), allowNull: false },
      sort_order: { type: INTEGER, allowNull: false, defaultValue: 0 },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["product_id"] }, { fields: ["attribute_id"] }],
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("product_attribute_values");
    await queryInterface.dropTable("product_attributes");
    await queryInterface.dropTable("product_variants");
    await queryInterface.dropTable("product_images");
    await queryInterface.dropTable("products");
    await queryInterface.dropTable("brands");
    await queryInterface.dropTable("categories");
  },
};
