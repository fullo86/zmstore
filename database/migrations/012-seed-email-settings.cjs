"use strict";

/**
 * Pastikan setting email baru tersedia sebagai row di `store_settings`.
 *
 * Kode sudah memiliki default, tetapi admin form & audit lebih jelas bila
 * row-nya benar-benar ada. Idempoten: row yang sudah ada tidak ditimpa.
 */
const SETTINGS = [
  { key: "require_email_verification", value: "true", group: "email" },
  { key: "notify_admin_new_order", value: "true", group: "email" },
];

module.exports = {
  async up(queryInterface) {
    for (const setting of SETTINGS) {
      await queryInterface.sequelize.query(
        `INSERT INTO store_settings (\`key\`, value, \`group\`, created_at, updated_at)
         SELECT :key, :value, :group, NOW(), NOW()
         WHERE NOT EXISTS (
           SELECT 1 FROM (SELECT id FROM store_settings WHERE \`key\` = :key) AS existing
         )`,
        { replacements: setting },
      );
    }
  },

  async down(queryInterface) {
    for (const setting of SETTINGS) {
      await queryInterface.sequelize.query(
        "DELETE FROM store_settings WHERE `key` = :key AND value = :value",
        { replacements: setting },
      );
    }
  },
};
