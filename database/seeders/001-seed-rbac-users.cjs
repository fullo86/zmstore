"use strict";

const bcrypt = require("bcryptjs");

/** Roles, permissions, staff and customer accounts. Password demo: Super123! / Admin123! / Staff123! / Customer123! */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    // migration 009 sudah menambahkan permission email_logs.view; bersihkan dulu agar tidak bentrok
    await queryInterface.bulkDelete("role_permissions", null, {});
    await queryInterface.bulkDelete("permissions", null, {});
    
    await queryInterface.bulkInsert("roles", [
      { id: 1, name: "SUPER_ADMIN", label: "Super Administrator", description: "Akses penuh ke seluruh sistem.", is_system: true, created_at: now, updated_at: now },
      { id: 2, name: "ADMIN", label: "Administrator", description: "Mengelola operasional toko.", is_system: true, created_at: now, updated_at: now },
      { id: 3, name: "STAFF", label: "Staff Operasional", description: "Mengelola pesanan dan stok.", is_system: true, created_at: now, updated_at: now },
      { id: 4, name: "CUSTOMER", label: "Customer", description: "Pembeli di storefront.", is_system: true, created_at: now, updated_at: now },
    ]);

    const permissions = [
      ["dashboard.view", "Lihat dashboard", "dashboard"],
      ["products.view", "Lihat produk", "products"],
      ["products.create", "Tambah produk", "products"],
      ["products.update", "Ubah produk", "products"],
      ["products.delete", "Hapus produk", "products"],
      ["categories.manage", "Kelola kategori", "catalog"],
      ["brands.manage", "Kelola brand", "catalog"],
      ["inventory.manage", "Kelola stok", "inventory"],
      ["orders.view", "Lihat pesanan", "orders"],
      ["orders.update", "Ubah status pesanan", "orders"],
      ["orders.cancel", "Batalkan pesanan", "orders"],
      ["customers.view", "Lihat customer", "customers"],
      ["payments.view", "Lihat pembayaran", "payments"],
      ["shipping.manage", "Kelola pengiriman", "shipping"],
      ["coupons.manage", "Kelola kupon", "promotions"],
      ["banners.manage", "Kelola banner", "promotions"],
      ["reviews.manage", "Moderasi ulasan", "reviews"],
      ["reports.view", "Lihat laporan", "reports"],
      ["settings.manage", "Kelola pengaturan", "settings"],
      ["staff.manage", "Kelola staff & role", "staff"],
      ["email_logs.view", "Lihat log email", "email"],
    ];

    await queryInterface.bulkInsert(
      "permissions",
      permissions.map(([name, label, group], i) => ({
        id: i + 1, name, label, group, created_at: now, updated_at: now,
      })),
    );

    const rolePermissions = [];
    let rpId = 1;
    for (let p = 1; p <= 21; p += 1) rolePermissions.push({ id: rpId++, role_id: 1, permission_id: p, created_at: now, updated_at: now });
    for (let p = 1; p <= 19; p += 1) rolePermissions.push({ id: rpId++, role_id: 2, permission_id: p, created_at: now, updated_at: now });
    rolePermissions.push({ id: rpId++, role_id: 2, permission_id: 21, created_at: now, updated_at: now });
    for (const p of [1, 2, 8, 9, 10, 14, 17]) rolePermissions.push({ id: rpId++, role_id: 3, permission_id: p, created_at: now, updated_at: now });
    await queryInterface.bulkInsert("role_permissions", rolePermissions);

    const hash = (password) => bcrypt.hashSync(password, 10);

    await queryInterface.bulkInsert("users", [
      { id: 1, role_id: 1, name: "Super Admin", email: "superadmin@zmstore.id", password_hash: hash("Super123!"), phone: "081200000001", status: "active", email_verified_at: now, created_at: now, updated_at: now },
      { id: 2, role_id: 2, name: "Admin Toko", email: "admin@zmstore.id", password_hash: hash("Admin123!"), phone: "081200000002", status: "active", email_verified_at: now, created_at: now, updated_at: now },
      { id: 3, role_id: 3, name: "Staff Operasional", email: "staff@zmstore.id", password_hash: hash("Staff123!"), phone: "081200000003", status: "active", email_verified_at: now, created_at: now, updated_at: now },
      { id: 4, role_id: 4, name: "Anindya Kirana", email: "customer@zmstore.id", password_hash: hash("Customer123!"), phone: "081234567890", status: "active", email_verified_at: now, created_at: now, updated_at: now },
      { id: 5, role_id: 4, name: "Raka Pratama", email: "raka@example.com", password_hash: hash("Customer123!"), phone: "081298765432", status: "active", email_verified_at: now, created_at: now, updated_at: now },
      { id: 6, role_id: 4, name: "Salsabila Putri", email: "salsa@example.com", password_hash: hash("Customer123!"), phone: "081377788899", status: "active", email_verified_at: now, created_at: now, updated_at: now },
      { id: 7, role_id: 4, name: "Dimas Arya", email: "dimas@example.com", password_hash: hash("Customer123!"), phone: "081455566677", status: "active", email_verified_at: now, created_at: now, updated_at: now },
      { id: 8, role_id: 4, name: "Nadia Prameswari", email: "nadia@example.com", password_hash: hash("Customer123!"), phone: "081511122233", status: "active", email_verified_at: now, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("user_addresses", [
      {
        id: 1, user_id: 4, label: "Rumah", recipient_name: "Anindya Kirana", phone: "081234567890",
        province_id: "6", province_name: "DKI Jakarta", city_id: "152", city_name: "Jakarta Selatan",
        district_id: "1507", district_name: "Kebayoran Baru", postal_code: "12190",
        address: "Jl. Senopati No. 45, RT 03/RW 02, Senayan", is_default: true, created_at: now, updated_at: now,
      },
      {
        id: 2, user_id: 4, label: "Kantor", recipient_name: "Anindya Kirana", phone: "081234567890",
        province_id: "6", province_name: "DKI Jakarta", city_id: "151", city_name: "Jakarta Pusat",
        district_id: "1508", district_name: "Menteng", postal_code: "10310",
        address: "Menara Sudirman Lt. 12, Jl. Jend. Sudirman Kav. 60", is_default: false, created_at: now, updated_at: now,
      },
      {
        id: 3, user_id: 5, label: "Rumah", recipient_name: "Raka Pratama", phone: "081298765432",
        province_id: "9", province_name: "Jawa Barat", city_id: "23", city_name: "Bandung",
        district_id: "1521", district_name: "Bandung Wetan", postal_code: "40115",
        address: "Jl. Citarum No. 18, Citarum", is_default: true, created_at: now, updated_at: now,
      },
      {
        id: 4, user_id: 6, label: "Rumah", recipient_name: "Salsabila Putri", phone: "081377788899",
        province_id: "11", province_name: "Jawa Timur", city_id: "444", city_name: "Surabaya",
        district_id: "1530", district_name: "Gubeng", postal_code: "60286",
        address: "Jl. Airlangga No. 7, Gubeng", is_default: true, created_at: now, updated_at: now,
      },
      {
        id: 5, user_id: 7, label: "Rumah", recipient_name: "Dimas Arya", phone: "081455566677",
        province_id: "5", province_name: "DI Yogyakarta", city_id: "501", city_name: "Yogyakarta",
        district_id: "1580", district_name: "Gondokusuman", postal_code: "55225",
        address: "Jl. Baciro No. 21, Gondokusuman", is_default: true, created_at: now, updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("user_addresses", null, {});
    await queryInterface.bulkDelete("users", null, {});
    await queryInterface.bulkDelete("role_permissions", null, {});
    await queryInterface.bulkDelete("permissions", null, {});
    await queryInterface.bulkDelete("roles", null, {});
  },
};
