"use strict";

/**
 * Log pengiriman email transaksional + permission `email_logs.view`.
 * Permission ditambahkan di migration (bukan hanya seeder) agar database yang sudah
 * berjalan di production ikut mendapat akses tanpa menjalankan ulang seeder.
 */
module.exports = {
  async up(queryInterface, Sequelize) {
    const { BIGINT, STRING, TEXT, ENUM, DATE } = Sequelize;
    const timestamps = {
      created_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
      updated_at: { type: DATE, allowNull: false, defaultValue: Sequelize.literal("CURRENT_TIMESTAMP") },
    };

    await queryInterface.createTable("email_logs", {
      id: { type: BIGINT.UNSIGNED, primaryKey: true, autoIncrement: true },
      user_id: {
        type: BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: "users", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      order_id: {
        type: BIGINT.UNSIGNED,
        allowNull: true,
        references: { model: "orders", key: "id" },
        onDelete: "SET NULL",
        onUpdate: "CASCADE",
      },
      to_email: { type: STRING(190), allowNull: false },
      template: { type: STRING(80), allowNull: false },
      subject: { type: STRING(255), allowNull: false },
      status: { type: ENUM("SENT", "FAILED", "SKIPPED"), allowNull: false, defaultValue: "SENT" },
      error: { type: TEXT, allowNull: true },
      message_id: { type: STRING(255), allowNull: true },
      ...timestamps,
    }, {
      charset: "utf8mb4",
      collate: "utf8mb4_unicode_ci",
    });

    await queryInterface.addIndex("email_logs", ["order_id", "template"], {
      name: "email_logs_order_template",
    });
    await queryInterface.addIndex("email_logs", ["status"], { name: "email_logs_status" });
    await queryInterface.addIndex("email_logs", ["template"], { name: "email_logs_template" });
    await queryInterface.addIndex("email_logs", ["created_at"], { name: "email_logs_created_at" });

    const now = new Date();

    let [permissionRows] = await queryInterface.sequelize.query(
      "SELECT id FROM permissions WHERE name = 'email_logs.view' LIMIT 1",
    );
    let permissionId = permissionRows[0]?.id;
    if (!permissionId) {
      await queryInterface.bulkInsert("permissions", [{
        name: "email_logs.view",
        label: "Lihat log email",
        group: "email",
        created_at: now,
        updated_at: now,
      }]);
      [permissionRows] = await queryInterface.sequelize.query(
        "SELECT id FROM permissions WHERE name = 'email_logs.view' LIMIT 1",
      );
      permissionId = permissionRows[0]?.id;
    }

    if (permissionId) {
      const [roles] = await queryInterface.sequelize.query(
        "SELECT id FROM roles WHERE name IN ('SUPER_ADMIN', 'ADMIN')",
      );
      for (const role of roles) {
        const [existing] = await queryInterface.sequelize.query(
          "SELECT id FROM role_permissions WHERE role_id = ? AND permission_id = ? LIMIT 1",
          { replacements: [role.id, permissionId] },
        );
        if (!existing.length) {
          await queryInterface.bulkInsert("role_permissions", [{
            role_id: role.id,
            permission_id: permissionId,
            created_at: now,
            updated_at: now,
          }]);
        }
      }
    }
  },

  async down(queryInterface) {
    const [permissionRows] = await queryInterface.sequelize.query(
      "SELECT id FROM permissions WHERE name = 'email_logs.view' LIMIT 1",
    );
    const permissionId = permissionRows[0]?.id;
    if (permissionId) {
      await queryInterface.bulkDelete("role_permissions", { permission_id: permissionId }, {});
      await queryInterface.bulkDelete("permissions", { id: permissionId }, {});
    }
    await queryInterface.dropTable("email_logs");
  },
};
