"use strict";

/**
 * Rebrand data LUMIÈRE -> ZMSTORE.
 *
 * Migration ini sengaja idempoten: aman dijalankan ulang, dan tidak menimpa
 * data yang sudah memakai branding baru. Nilai lama hanya diubah jika masih
 * mengandung branding lama.
 *
 * Catatan:
 * - Prefix order `LMR-` dan SKU lama TIDAK diubah agar data & integrasi aman.
 * - Cookie legacy (`lmr_*`) dan issuer `lumiere-store` juga tidak diubah;
 *   keduanya hanya dibaca sebagai fallback transisi.
 */

const OLD_BRAND_UPPER = "LUMIÈRE";
const NEW_BRAND_UPPER = "ZMSTORE";
const OLD_BRAND_TITLE = "Lumiere";
const OLD_EMAIL_DOMAIN = "@lumiere.id";
const NEW_EMAIL_DOMAIN = "@zmstore.id";
const OLD_COUPON = "LUMIERE20";
const NEW_COUPON = "ZMSTORE20";
const OLD_BRAND_SLUG = "lumiere";
const NEW_BRAND_SLUG = "zmstore";

const SETTING_KEYS = ["store_name", "store_description", "store_email", "seo_title"];

async function tableExists(queryInterface, table) {
  const tables = await queryInterface.showAllTables();
  return tables
    .map((entry) => (typeof entry === "string" ? entry : entry.tableName))
    .includes(table);
}

async function replaceSettingValue(queryInterface, key, from, to) {
  await queryInterface.sequelize.query(
    "UPDATE store_settings SET value = REPLACE(value, :from, :to) WHERE `key` = :key AND value LIKE :like",
    { replacements: { from, to, key, like: `%${from}%` } },
  );
}

async function migrateUsersEmails(queryInterface, fromDomain, toDomain) {
  const [users] = await queryInterface.sequelize.query(
    "SELECT id, email FROM users WHERE email LIKE :like",
    { replacements: { like: `%${fromDomain}` } },
  );

  for (const user of users) {
    const nextEmail = String(user.email).replace(fromDomain, toDomain);
    const [conflict] = await queryInterface.sequelize.query(
      "SELECT id FROM users WHERE email = :email LIMIT 1",
      { replacements: { email: nextEmail } },
    );
    if (conflict.length > 0) continue;
    await queryInterface.sequelize.query(
      "UPDATE users SET email = :email WHERE id = :id",
      { replacements: { email: nextEmail, id: user.id } },
    );
  }
}

async function migrateNewsletterEmails(queryInterface, fromDomain, toDomain) {
  if (!(await tableExists(queryInterface, "newsletter_subscribers"))) return;

  const [rows] = await queryInterface.sequelize.query(
    "SELECT id, email FROM newsletter_subscribers WHERE email LIKE :like",
    { replacements: { like: `%${fromDomain}` } },
  );

  for (const row of rows) {
    const nextEmail = String(row.email).replace(fromDomain, toDomain);
    const [conflict] = await queryInterface.sequelize.query(
      "SELECT id FROM newsletter_subscribers WHERE email = :email LIMIT 1",
      { replacements: { email: nextEmail } },
    );
    if (conflict.length > 0) continue;
    await queryInterface.sequelize.query(
      "UPDATE newsletter_subscribers SET email = :email WHERE id = :id",
      { replacements: { email: nextEmail, id: row.id } },
    );
  }
}

async function migrateCoupon(queryInterface, fromCode, toCode) {
  if (!(await tableExists(queryInterface, "coupons"))) return;

  const [source] = await queryInterface.sequelize.query(
    "SELECT id FROM coupons WHERE code = :code LIMIT 1",
    { replacements: { code: fromCode } },
  );
  if (source.length === 0) return;

  const [target] = await queryInterface.sequelize.query(
    "SELECT id FROM coupons WHERE code = :code LIMIT 1",
    { replacements: { code: toCode } },
  );

  if (target.length === 0) {
    await queryInterface.sequelize.query(
      "UPDATE coupons SET code = :toCode WHERE code = :fromCode",
      { replacements: { fromCode, toCode } },
    );
    return;
  }

  // Kode baru sudah ada: nonaktifkan kode lama agar tidak dobel & tetap
  // menyimpan riwayat coupon_usages.
  await queryInterface.sequelize.query(
    "UPDATE coupons SET is_active = 0 WHERE code = :code",
    { replacements: { code: fromCode } },
  );
}

async function migrateBrand(queryInterface, fromSlug, toSlug, fromName, toName) {
  if (!(await tableExists(queryInterface, "brands"))) return;

  await queryInterface.sequelize.query(
    "UPDATE brands SET name = REPLACE(name, :from, :to), description = REPLACE(description, :from, :to) WHERE name LIKE :like OR slug = :fromSlug",
    {
      replacements: {
        from: fromName,
        to: toName,
        like: `%${fromName}%`,
        fromSlug,
      },
    },
  );

  const [source] = await queryInterface.sequelize.query(
    "SELECT id FROM brands WHERE slug = :slug LIMIT 1",
    { replacements: { slug: fromSlug } },
  );
  if (source.length === 0) return;

  const [target] = await queryInterface.sequelize.query(
    "SELECT id FROM brands WHERE slug = :slug LIMIT 1",
    { replacements: { slug: toSlug } },
  );

  if (target.length === 0) {
    await queryInterface.sequelize.query(
      "UPDATE brands SET slug = :toSlug, name = :toName WHERE slug = :fromSlug",
      { replacements: { toSlug, toName, fromSlug } },
    );
  } else {
    await queryInterface.sequelize.query(
      "UPDATE brands SET name = :toName WHERE slug = :fromSlug",
      { replacements: { toName, fromSlug } },
    );
  }
}

module.exports = {
  async up(queryInterface) {
    if (!(await tableExists(queryInterface, "store_settings"))) return;

    await replaceSettingValue(queryInterface, "store_name", OLD_BRAND_UPPER, NEW_BRAND_UPPER);
    await replaceSettingValue(queryInterface, "store_name", OLD_BRAND_TITLE, NEW_BRAND_UPPER);
    await replaceSettingValue(queryInterface, "store_description", OLD_BRAND_UPPER, NEW_BRAND_UPPER);
    await replaceSettingValue(queryInterface, "store_email", OLD_EMAIL_DOMAIN, NEW_EMAIL_DOMAIN);
    await replaceSettingValue(queryInterface, "seo_title", OLD_BRAND_UPPER, NEW_BRAND_UPPER);
    await replaceSettingValue(queryInterface, "seo_title", OLD_BRAND_TITLE, NEW_BRAND_UPPER);

    // Bank holder & nilai setting lain yang mungkin masih memuat brand lama.
    await queryInterface.sequelize.query(
      "UPDATE store_settings SET value = REPLACE(REPLACE(value, :oldUpper, :newUpper), :oldTitle, :newUpper) WHERE value LIKE :like",
      {
        replacements: {
          oldUpper: OLD_BRAND_UPPER,
          newUpper: NEW_BRAND_UPPER,
          oldTitle: OLD_BRAND_TITLE,
          like: `%${OLD_BRAND_TITLE}%`,
        },
      },
    );

    await migrateBrand(queryInterface, OLD_BRAND_SLUG, NEW_BRAND_SLUG, OLD_BRAND_UPPER, NEW_BRAND_UPPER);
    await migrateCoupon(queryInterface, OLD_COUPON, NEW_COUPON);
    await migrateUsersEmails(queryInterface, OLD_EMAIL_DOMAIN, NEW_EMAIL_DOMAIN);
    await migrateNewsletterEmails(queryInterface, OLD_EMAIL_DOMAIN, NEW_EMAIL_DOMAIN);
  },

  async down(queryInterface) {
    if (!(await tableExists(queryInterface, "store_settings"))) return;

    await replaceSettingValue(queryInterface, "store_name", NEW_BRAND_UPPER, OLD_BRAND_UPPER);
    await replaceSettingValue(queryInterface, "store_description", NEW_BRAND_UPPER, OLD_BRAND_UPPER);
    await replaceSettingValue(queryInterface, "store_email", NEW_EMAIL_DOMAIN, OLD_EMAIL_DOMAIN);
    await replaceSettingValue(queryInterface, "seo_title", NEW_BRAND_UPPER, OLD_BRAND_UPPER);

    await migrateBrand(queryInterface, NEW_BRAND_SLUG, OLD_BRAND_SLUG, NEW_BRAND_UPPER, OLD_BRAND_UPPER);
    await migrateCoupon(queryInterface, NEW_COUPON, OLD_COUPON);
    await migrateUsersEmails(queryInterface, NEW_EMAIL_DOMAIN, OLD_EMAIL_DOMAIN);
    await migrateNewsletterEmails(queryInterface, NEW_EMAIL_DOMAIN, OLD_EMAIL_DOMAIN);
  },
};
