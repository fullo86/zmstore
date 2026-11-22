"use strict";

/** Banner, kupon, pengaturan toko dan subscriber newsletter. */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const daysFromNow = (n) => new Date(now.getTime() + n * 86_400_000);
    const daysAgo = (n) => new Date(now.getTime() - n * 86_400_000);
    const img = (id, w = 1800) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

    // migration 012 sudah menambah 2 row store_settings; bersihkan agar tidak bentrok
    // (banners & coupons ikut dibersihkan supaya seeder ini bisa diulang)
    await queryInterface.bulkDelete("coupons", null, {});
    await queryInterface.bulkDelete("banners", null, {});
    await queryInterface.bulkDelete("store_settings", null, {});

    await queryInterface.bulkInsert("banners", [
      {
        id: 1, title: "Koleksi Musim Ini", subtitle: "Dapatkan diskon hingga 30% untuk koleksi terbaru.",
        description: "Siluet ringan, bahan alami, dan warna netral untuk hari-hari yang lebih hangat.",
        image: img("1483985988355-763728e1935b"), mobile_image: img("1483985988355-763728e1935b", 900),
        cta_text: "Belanja Sekarang", cta_url: "/shop", badge: "Spring / Summer 2026",
        position: "hero", background_color: "#f2ede6", display_order: 1, is_active: true,
        starts_at: daysAgo(10), expires_at: daysFromNow(80), created_at: now, updated_at: now,
      },
      {
        id: 2, title: "Esensial untuk Pria Modern", subtitle: "Potongan rapi, bahan nyaman, gaya tanpa usaha.",
        description: "Denim, linen, dan tailoring ringan yang dirancang untuk dipakai setiap hari.",
        image: img("1591047139829-d91aecb6caea"), mobile_image: img("1591047139829-d91aecb6caea", 900),
        cta_text: "Lihat Koleksi Pria", cta_url: "/category/men", badge: "Men's Edit",
        position: "hero", background_color: "#e8e4dd", display_order: 2, is_active: true,
        starts_at: daysAgo(10), expires_at: daysFromNow(80), created_at: now, updated_at: now,
      },
      {
        id: 3, title: "Aksesori yang Berbicara", subtitle: "Detail kecil, kesan yang bertahan lama.",
        description: "Dari jam tangan minimalis hingga tas anyaman buatan pengrajin lokal.",
        image: img("1515562141207-7a88fb7ce338"), mobile_image: img("1515562141207-7a88fb7ce338", 900),
        cta_text: "Jelajahi Aksesori", cta_url: "/category/accessories", badge: "Accessories",
        position: "hero", background_color: "#efe9df", display_order: 3, is_active: true,
        starts_at: daysAgo(10), expires_at: daysFromNow(80), created_at: now, updated_at: now,
      },
      {
        id: 4, title: "The Soft Tailoring Edit", subtitle: "Blazer, rok plisket, dan blouse silk dalam warna netral.",
        description: "Kapsul wardrobe yang mudah dipadupadankan dari pagi hingga malam.",
        image: img("1551028719-00167b16eac5", 1400), mobile_image: null,
        cta_text: "Shop the Edit", cta_url: "/shop?sort=newest", badge: "Editor's Picks",
        position: "promo", background_color: "#e7e1d8", display_order: 1, is_active: true,
        starts_at: null, expires_at: null, created_at: now, updated_at: now,
      },
      {
        id: 5, title: "Tas untuk Setiap Hari", subtitle: "Kulit full-grain dan anyaman tangan, dibuat untuk bertahan.",
        description: "Koleksi tas dengan siluet abadi dan detail buatan tangan.",
        image: img("1553062407-98eeb64c6a62", 1400), mobile_image: null,
        cta_text: "Lihat Koleksi Tas", cta_url: "/category/bags", badge: "Bags",
        position: "promo", background_color: "#eae3d9", display_order: 2, is_active: true,
        starts_at: null, expires_at: null, created_at: now, updated_at: now,
      },
    ]);

    await queryInterface.bulkInsert("coupons", [
      {
        id: 1, code: "WELCOME10", description: "Diskon 10% untuk pembelian pertama (maks. Rp 100.000).",
        discount_type: "percentage", value: 10, min_purchase: 300000, max_discount: 100000,
        usage_limit: 500, used_count: 24, per_customer_limit: 1,
        starts_at: daysAgo(30), expires_at: daysFromNow(90), is_active: true, created_at: now, updated_at: now,
      },
      {
        id: 2, code: "HEMAT50K", description: "Potongan langsung Rp 50.000 dengan minimum belanja Rp 400.000.",
        discount_type: "fixed", value: 50000, min_purchase: 400000, max_discount: null,
        usage_limit: 100, used_count: 12, per_customer_limit: 2,
        starts_at: daysAgo(14), expires_at: daysFromNow(30), is_active: true, created_at: now, updated_at: now,
      },
      {
        id: 3, code: "ZMSTORE20", description: "Diskon 20% untuk koleksi baru, maksimal Rp 200.000.",
        discount_type: "percentage", value: 20, min_purchase: 750000, max_discount: 200000,
        usage_limit: 200, used_count: 6, per_customer_limit: 1,
        starts_at: daysAgo(5), expires_at: daysFromNow(25), is_active: true, created_at: now, updated_at: now,
      },
      {
        id: 4, code: "WEEKEND15", description: "Diskon 15% khusus akhir pekan (maks. Rp 150.000).",
        discount_type: "percentage", value: 15, min_purchase: 500000, max_discount: 150000,
        usage_limit: 150, used_count: 0, per_customer_limit: 1,
        starts_at: now, expires_at: daysFromNow(60), is_active: true, created_at: now, updated_at: now,
      },
    ]);

    const settingRows = [
      ["store_name", "ZMSTORE", "general"],
      ["store_tagline", "Modern Fashion, Timeless Elegance", "general"],
      ["store_description", "ZMSTORE menghadirkan koleksi fashion modern dengan material pilihan dan desain yang abadi. Dibuat untuk kamu yang percaya bahwa gaya adalah bahasa.", "general"],
      ["store_email", "hello@zmstore.id", "general"],
      ["store_phone", "0812-3456-7890", "general"],
      ["store_address", "Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan 12110", "general"],
      ["instagram_url", "https://instagram.com", "social"],
      ["facebook_url", "https://facebook.com", "social"],
      ["tiktok_url", "https://tiktok.com", "social"],
      ["origin_district_id", "1507", "shipping"],
      ["origin_city_id", "152", "shipping"],
      ["origin_label", "Kebayoran Baru, Jakarta Selatan", "shipping"],
      ["default_courier", "jne", "shipping"],
      ["shipping_enabled", "true", "shipping"],
      ["free_shipping_min", "750000", "shipping"],
      ["tax_enabled", "false", "tax"],
      ["tax_percent", "11", "tax"],
      ["payment_enabled", "true", "payment"],
      ["cod_enabled", "false", "payment"],
      ["enabled_payment_methods", "bca_va,bni_va,bri_va,permata_va,mandiri_bill,qris,gopay,shopeepay,indomaret,alfamart,credit_card", "payment"],
      ["bank_accounts", JSON.stringify([
        { bank: "BCA", number: "1234567890", holder: "ZMSTORE" },
        { bank: "Mandiri", number: "0987654321", holder: "ZMSTORE" },
      ]), "payment"],
      ["seo_title", "ZMSTORE — Modern Fashion Store", "seo"],
      ["seo_description", "Koleksi fashion modern untuk wanita & pria. Pengiriman ke seluruh Indonesia.", "seo"],
      ["maintenance_mode", "false", "general"],
      ["require_email_verification", "true", "email"],
      ["notify_admin_new_order", "true", "email"],
    ];

    await queryInterface.bulkInsert(
      "store_settings",
      settingRows.map(([key, value, group], i) => ({ id: i + 1, key, value, group, created_at: now, updated_at: now })),
    );

    await queryInterface.bulkInsert("newsletter_subscribers", [
      { id: 1, email: "citra@example.com", is_active: true, created_at: daysAgo(20), updated_at: now },
      { id: 2, email: "budi@example.com", is_active: true, created_at: daysAgo(15), updated_at: now },
      { id: 3, email: "maya@example.com", is_active: true, created_at: daysAgo(9), updated_at: now },
      { id: 4, email: "reza@example.com", is_active: true, created_at: daysAgo(4), updated_at: now },
      { id: 5, email: "tari@example.com", is_active: true, created_at: daysAgo(1), updated_at: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("newsletter_subscribers", null, {});
    await queryInterface.bulkDelete("store_settings", null, {});
    await queryInterface.bulkDelete("coupons", null, {});
    await queryInterface.bulkDelete("banners", null, {});
  },
};
