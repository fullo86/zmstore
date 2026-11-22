"use strict";

/** Auth + RBAC + customer addresses. */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, TEXT, BOOLEAN, DATE, ENUM, JSON } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("roles", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: STRING(50), allowNull: false, unique: true },
      label: { type: STRING(100), allowNull: false },
      description: { type: STRING(255), allowNull: true },
      is_system: { type: BOOLEAN, allowNull: false, defaultValue: false },
      ...timestamps,
    }, { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" });

    await queryInterface.createTable("permissions", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      name: { type: STRING(100), allowNull: false, unique: true },
      label: { type: STRING(150), allowNull: false },
      group: { type: STRING(50), allowNull: false, defaultValue: "general" },
      ...timestamps,
    }, { charset: "utf8mb4", collate: "utf8mb4_unicode_ci" });

    await queryInterface.createTable("role_permissions", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      role_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "roles", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      permission_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "permissions", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ unique: true, fields: ["role_id", "permission_id"] }],
    });

    await queryInterface.createTable("users", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      role_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "roles", key: "id" }, onDelete: "RESTRICT", onUpdate: "CASCADE",
      },
      name: { type: STRING(120), allowNull: false },
      email: { type: STRING(190), allowNull: false, unique: true },
      password_hash: { type: STRING(255), allowNull: false },
      phone: { type: STRING(30), allowNull: true },
      avatar: { type: STRING(500), allowNull: true },
      status: { type: ENUM("active", "inactive", "banned"), allowNull: false, defaultValue: "active" },
      email_verified_at: { type: DATE, allowNull: true },
      last_login_at: { type: DATE, allowNull: true },
      reset_token_hash: { type: STRING(255), allowNull: true },
      reset_token_expires_at: { type: DATE, allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["role_id"] }, { fields: ["status"] }],
    });

    await queryInterface.createTable("user_addresses", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: {
        type: BIGINT.UNSIGNED, allowNull: false,
        references: { model: "users", key: "id" }, onDelete: "CASCADE", onUpdate: "CASCADE",
      },
      label: { type: STRING(60), allowNull: false, defaultValue: "Rumah" },
      recipient_name: { type: STRING(120), allowNull: false },
      phone: { type: STRING(30), allowNull: false },
      province_id: { type: STRING(20), allowNull: true },
      province_name: { type: STRING(120), allowNull: true },
      city_id: { type: STRING(20), allowNull: true },
      city_name: { type: STRING(120), allowNull: true },
      district_id: { type: STRING(20), allowNull: true },
      district_name: { type: STRING(120), allowNull: true },
      postal_code: { type: STRING(10), allowNull: true },
      address: { type: TEXT, allowNull: false },
      is_default: { type: BOOLEAN, allowNull: false, defaultValue: false },
      ...timestamps,
    }, {
      charset: "utf8mb4", collate: "utf8mb4_unicode_ci",
      indexes: [{ fields: ["user_id"] }],
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable("user_addresses");
    await queryInterface.dropTable("users");
    await queryInterface.dropTable("role_permissions");
    await queryInterface.dropTable("permissions");
    await queryInterface.dropTable("roles");
  },
};
