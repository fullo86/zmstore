"use strict";

/** Katalog demo: kategori, brand, produk, gambar, varian, atribut. */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const daysAgo = (n) => new Date(now.getTime() - n * 86_400_000);
    const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

    await queryInterface.bulkInsert("categories", [
      { id: 1, parent_id: null, name: "Women", slug: "women", image: img("1483985988355-763728e1935b"), description: "Koleksi pakaian dan aksesori untuk perempuan modern.", display_order: 1, is_active: true, created_at: now, updated_at: now },
      { id: 2, parent_id: null, name: "Men", slug: "men", image: img("1591047139829-d91aecb6caea"), description: "Potongan rapi dan bahan berkualitas untuk pria.", display_order: 2, is_active: true, created_at: now, updated_at: now },
      { id: 3, parent_id: null, name: "Accessories", slug: "accessories", image: img("1515562141207-7a88fb7ce338"), description: "Detail kecil yang menyempurnakan gaya.", display_order: 3, is_active: true, created_at: now, updated_at: now },
      { id: 4, parent_id: 3, name: "Bags", slug: "bags", image: img("1584917865442-de89df76afd3"), description: "Tas kulit dan anyaman dengan siluet abadi.", display_order: 4, is_active: true, created_at: now, updated_at: now },
      { id: 5, parent_id: null, name: "Shoes", slug: "shoes", image: img("1549298916-b41d501d3772"), description: "Sepatu nyaman untuk langkah setiap hari.", display_order: 5, is_active: true, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("brands", [
      { id: 1, name: "ZMSTORE", slug: "zmstore", logo: null, description: "Label utama kami: fashion modern dengan material pilihan.", is_active: true, created_at: now, updated_at: now },
      { id: 2, name: "Atelier Nara", slug: "atelier-nara", logo: null, description: "Atelier slow-fashion dari Bandung.", is_active: true, created_at: now, updated_at: now },
      { id: 3, name: "Maison Rive", slug: "maison-rive", logo: null, description: "Tailoring kontemporer untuk perempuan.", is_active: true, created_at: now, updated_at: now },
      { id: 4, name: "Sable Studio", slug: "sable-studio", logo: null, description: "Denim dan ready-to-wear kasual.", is_active: true, created_at: now, updated_at: now },
      { id: 5, name: "Ode & Co", slug: "ode-and-co", logo: null, description: "Aksesori kulit buatan pengrajin lokal.", is_active: true, created_at: now, updated_at: now },
    ]);

    await queryInterface.bulkInsert("product_attributes", [
      { id: 1, name: "Material", slug: "material", type: "select", created_at: now, updated_at: now },
      { id: 2, name: "Care", slug: "care", type: "text", created_at: now, updated_at: now },
    ]);

    const products = [
      {
        id: 1, category_id: 2, brand_id: 4, name: "Denim Trucker Jacket", slug: "denim-trucker-jacket",
        sku: "LMR-DNM-001", price: 889000, sale_price: 689000, weight: 800, featured: true, sold: 128, rating: 4.8, reviews: 34,
        short: "Jaket denim klasik dengan potongan boxy dan wash medium indigo.",
        desc: "Denim trucker jacket dengan siluet boxy yang modern. Dibuat dari 100% cotton denim 12 oz, dilengkapi kancing logam matte dan empat kantong fungsional. Semakin nyaman seiring pemakaian.",
        sizes: ["S", "M", "L", "XL"], colors: [{ name: "Medium Indigo", hex: "#3b4a62" }, { name: "Light Wash", hex: "#9db2c6" }], stock: 8, images: ["1551028719-00167b16eac5", "1542272604-787c3835535d"], created: 4,
      },
      {
        id: 2, category_id: 1, brand_id: 3, name: "Green Button Midi Dress", slug: "green-button-midi-dress",
        sku: "LMR-DRS-002", price: 749000, sale_price: null, weight: 400, featured: true, sold: 96, rating: 4.9, reviews: 28,
        short: "Midi dress hijau sage dengan detail kancing dan belt senada.",
        desc: "Midi dress dengan bahan viscose yang jatuh lembut di badan. Detail kancing depan dan belt yang dapat dilepas memberi siluet yang fleksibel, dari kantor hingga makan malam.",
        sizes: ["XS", "S", "M", "L"], colors: [{ name: "Sage Green", hex: "#7f8f75" }], stock: 9, images: ["1595777457583-95e059d581b8", "1496747611176-843222e1e57c"], created: 2,
      },
      {
        id: 3, category_id: 1, brand_id: 1, name: "White Linen Belted Dress", slug: "white-linen-belted-dress",
        sku: "LMR-DRS-003", price: 689000, sale_price: null, weight: 380, featured: true, sold: 87, rating: 4.7, reviews: 21,
        short: "Dress linen putih dengan ikat pinggang dan saku samping.",
        desc: "Dress linen blend berwarna ivory dengan potongan relaxed. Dilengkapi saku samping tersembunyi dan belt kain yang dapat diikat sesuai selera.",
        sizes: ["S", "M", "L"], colors: [{ name: "Ivory", hex: "#f1ebe1" }], stock: 10, images: ["1594633312681-425c7b97ccd1", "1487222477894-8943e31ef7b2"], created: 7,
      },
      {
        id: 4, category_id: 3, brand_id: 5, name: "Tortoiseshell Drop Earrings", slug: "tortoiseshell-drop-earrings",
        sku: "LMR-ACC-004", price: 249000, sale_price: 199000, weight: 80, featured: false, sold: 210, rating: 4.6, reviews: 44,
        short: "Anting akrilik motif tortoiseshell dengan kait hypoallergenic.",
        desc: "Anting drop ringan dengan motif tortoiseshell yang khas. Kait berbahan stainless steel berlapis emas 18k, aman untuk kulit sensitif.",
        sizes: [], colors: [{ name: "Amber", hex: "#9a5b2d" }], stock: 24, images: ["1515562141207-7a88fb7ce338", "1434389677669-e08b4cac3105"], created: 12,
      },
      {
        id: 5, category_id: 5, brand_id: 1, name: "Leather Lace-Up Boots", slug: "leather-lace-up-boots",
        sku: "LMR-SHO-005", price: 1299000, sale_price: null, weight: 1100, featured: true, sold: 54, rating: 4.8, reviews: 17,
        short: "Boots kulit sapi dengan sol karet dan tali kulit asli.",
        desc: "Lace-up boots dengan upper kulit sapi full-grain dan lining kulit domba. Sol karet bergaya commando memberi cengkeraman di segala medan.",
        sizes: ["39", "40", "41", "42", "43"], colors: [{ name: "Cognac", hex: "#7a4a2b" }], stock: 6, images: ["1549298916-b41d501d3772", "1600185365483-26d7a4cc7519"], created: 20,
      },
      {
        id: 6, category_id: 3, brand_id: 5, name: "Tan Leather Wallet", slug: "tan-leather-wallet",
        sku: "LMR-ACC-006", price: 499000, sale_price: 399000, weight: 150, featured: false, sold: 143, rating: 4.7, reviews: 31,
        short: "Dompet bifold kulit dengan 8 slot kartu dan kompartemen uang.",
        desc: "Dompet bifold dari kulit sapi nabati yang akan membentuk patina indah. Dilengkapi RFID blocking layer untuk keamanan kartu.",
        sizes: [], colors: [{ name: "Tan", hex: "#b57a4d" }], stock: 18, images: ["1590874103328-eac38a683ce7", "1553062407-98eeb64c6a62"], created: 15,
      },
      {
        id: 7, category_id: 1, brand_id: 2, name: "Ink-Dot Wrap Dress", slug: "ink-dot-wrap-dress",
        sku: "LMR-DRS-007", price: 829000, sale_price: null, weight: 420, featured: false, sold: 62, rating: 4.5, reviews: 13,
        short: "Wrap dress bermotif titik tinta dengan lengan bishop.",
        desc: "Wrap dress dengan motif titik yang digambar tangan. Lengan bishop dan ikatan pinggang menciptakan proporsi yang feminin.",
        sizes: ["S", "M", "L"], colors: [{ name: "Ink", hex: "#252a36" }], stock: 7, images: ["1496747611176-843222e1e57c", "1595777457583-95e059d581b8"], created: 9,
      },
      {
        id: 8, category_id: 4, brand_id: 2, name: "Round Rattan Crossbody Bag", slug: "round-rattan-crossbody-bag",
        sku: "LMR-BAG-008", price: 569000, sale_price: null, weight: 450, featured: true, sold: 71, rating: 4.6, reviews: 19,
        short: "Tas anyaman rotan bulat dengan strap kulit.",
        desc: "Tas rotan anyaman tangan dengan lining kanvas dan strap kulit yang dapat disesuaikan. Dibuat oleh pengrajin di Jepara.",
        sizes: [], colors: [{ name: "Natural", hex: "#c8a26a" }], stock: 12, images: ["1584917865442-de89df76afd3", "1590874103328-eac38a683ce7"], created: 5,
      },
      {
        id: 9, category_id: 2, brand_id: 4, name: "Relaxed Light-Wash Jeans", slug: "relaxed-light-wash-jeans",
        sku: "LMR-DNM-009", price: 649000, sale_price: null, weight: 750, featured: true, sold: 156, rating: 4.7, reviews: 39,
        short: "Jeans relaxed fit dengan wash biru muda dan hem mentah.",
        desc: "Jeans dengan potongan relaxed melalui pinggul dan paha. Denim 13 oz dengan wash ringan, dilengkapi lima kantong klasik.",
        sizes: ["28", "30", "32", "34", "36"], colors: [{ name: "Light Wash", hex: "#a8bfd4" }], stock: 10, images: ["1542272604-787c3835535d", "1576995853123-5a10305d93c0"], created: 3,
      },
      {
        id: 10, category_id: 2, brand_id: 1, name: "Linen Crew-Neck Shirt Set", slug: "linen-crew-neck-shirt-set",
        sku: "LMR-SET-010", price: 589000, sale_price: 489000, weight: 520, featured: false, sold: 48, rating: 4.4, reviews: 11,
        short: "Set kaus dan celana linen dengan potongan santai.",
        desc: "Set dua potong dari linen blend yang breathable. Kaus crew-neck dan celana dengan tali serut, cocok untuk cuaca tropis.",
        sizes: ["S", "M", "L", "XL"], colors: [{ name: "Sand", hex: "#d6c7ad" }], stock: 9, images: ["1591047139829-d91aecb6caea", "1620799140408-edc6dcb6d633"], created: 11,
      },
      {
        id: 11, category_id: 3, brand_id: 5, name: "Minimalist Leather Watch", slug: "minimalist-leather-watch",
        sku: "LMR-ACC-011", price: 1599000, sale_price: 1299000, weight: 200, featured: true, sold: 39, rating: 4.9, reviews: 12,
        short: "Jam tangan minimalis dengan strap kulit dan mesin Jepang.",
        desc: "Jam tangan dengan dial 38mm, kaca sapphire, dan strap kulit Italia. Mesin quartz Jepang dengan ketahanan air 5 ATM.",
        sizes: [], colors: [{ name: "Brown", hex: "#6b4423" }], stock: 8, images: ["1523275335684-37898b6baf30", "1434389677669-e08b4cac3105"], created: 25,
      },
      {
        id: 12, category_id: 1, brand_id: 3, name: "Structured Wool Blazer", slug: "structured-wool-blazer",
        sku: "LMR-OUT-012", price: 1149000, sale_price: 949000, weight: 900, featured: true, sold: 57, rating: 4.8, reviews: 22,
        short: "Blazer wol berpotongan terstruktur dengan bahu lembut.",
        desc: "Blazer dari wol campuran dengan lining satin. Potongan single-breasted dengan dua kancing dan bahu yang tidak kaku.",
        sizes: ["S", "M", "L", "XL"], colors: [{ name: "Charcoal", hex: "#3d3d3d" }, { name: "Camel", hex: "#b58a5e" }], stock: 6, images: ["1551028719-00167b16eac5", "1539109136881-3be0616acf4b"], created: 6,
      },
      {
        id: 13, category_id: 5, brand_id: 4, name: "Classic White Sneakers", slug: "classic-white-sneakers",
        sku: "LMR-SHO-013", price: 999000, sale_price: 899000, weight: 950, featured: true, sold: 187, rating: 4.6, reviews: 52,
        short: "Sneakers kulit putih minimalis dengan sol karet natural.",
        desc: "Sneakers low-top dari kulit lembut dengan lining breathable. Sol karet vulkanisir memberi kenyamanan sepanjang hari.",
        sizes: ["39", "40", "41", "42", "43", "44"], colors: [{ name: "White", hex: "#f5f5f5" }], stock: 8, images: ["1600185365483-26d7a4cc7519", "1542291026-7eec264c27ff"], created: 8,
      },
      {
        id: 14, category_id: 1, brand_id: 2, name: "Pleated Midi Skirt", slug: "pleated-midi-skirt",
        sku: "LMR-SKT-014", price: 599000, sale_price: null, weight: 350, featured: false, sold: 64, rating: 4.5, reviews: 15,
        short: "Rok plisket midi dengan pinggang elastis.",
        desc: "Rok plisket dengan jatuhan lembut dan pinggang elastis yang nyaman. Panjang midi yang mudah dipadukan dengan kaus atau blazer.",
        sizes: ["S", "M", "L"], colors: [{ name: "Oat", hex: "#d8ccb8" }], stock: 11, images: ["1483985988355-763728e1935b", "1503342217505-b0a15ec3261c"], created: 13,
      },
      {
        id: 15, category_id: 2, brand_id: 1, name: "Oversized Cotton Shirt", slug: "oversized-cotton-shirt",
        sku: "LMR-SHT-015", price: 459000, sale_price: null, weight: 400, featured: false, sold: 92, rating: 4.4, reviews: 16,
        short: "Kemeja katun oversized dengan kerah klasik.",
        desc: "Kemeja dari katun poplin 100% dengan potongan oversized. Cocok dipakai terbuka sebagai layer atau dikancing penuh.",
        sizes: ["S", "M", "L", "XL"], colors: [{ name: "White", hex: "#fafafa" }, { name: "Sky", hex: "#a9c2d9" }], stock: 12, images: ["1620799140408-edc6dcb6d633", "1521572163474-6864f9cf17ab"], created: 1,
      },
      {
        id: 16, category_id: 4, brand_id: 3, name: "Mini Leather Tote", slug: "mini-leather-tote",
        sku: "LMR-BAG-016", price: 1499000, sale_price: 1199000, weight: 700, featured: true, sold: 45, rating: 4.8, reviews: 14,
        short: "Tote mini kulit dengan magnet closure dan strap panjang.",
        desc: "Tote mini dari kulit sapi dengan struktur tegas. Muat ponsel, dompet, dan kosmetik kecil; dilengkapi strap yang dapat dilepas.",
        sizes: [], colors: [{ name: "Espresso", hex: "#4a3327" }], stock: 7, images: ["1553062407-98eeb64c6a62", "1584917865442-de89df76afd3"], created: 10,
      },
      {
        id: 17, category_id: 1, brand_id: 3, name: "Silk Wrap Blouse", slug: "silk-wrap-blouse",
        sku: "LMR-BLS-017", price: 799000, sale_price: null, weight: 300, featured: false, sold: 38, rating: 4.7, reviews: 9,
        short: "Blouse silk dengan detail wrap dan manset lipat.",
        desc: "Blouse dari silk blend dengan drape yang elegan. Detail wrap menciptakan garis V yang flattering, cocok untuk acara formal.",
        sizes: ["XS", "S", "M", "L"], colors: [{ name: "Pearl", hex: "#e8e2d8" }], stock: 9, images: ["1503342217505-b0a15ec3261c", "1483985988355-763728e1935b"], created: 0,
      },
      {
        id: 18, category_id: 3, brand_id: 5, name: "Sculptural Gold Necklace", slug: "sculptural-gold-necklace",
        sku: "LMR-ACC-018", price: 549000, sale_price: null, weight: 90, featured: false, sold: 77, rating: 4.6, reviews: 20,
        short: "Kalung gold-plated dengan pendant sculptural.",
        desc: "Kalung dengan rantai torsi dan pendant organik berlapis emas 18k. Panjang 45cm dengan extender 5cm.",
        sizes: [], colors: [{ name: "Gold", hex: "#c9a227" }], stock: 15, images: ["1515562141207-7a88fb7ce338", "1485968579580-b6d095142e6e"], created: 18,
      },
    ];

    const productRows = [];
    const imageRows = [];
    const variantRows = [];
    const attributeValueRows = [];
    let imageId = 1;
    let variantId = 1;
    let attributeValueId = 1;

    for (const p of products) {
      const sizes = p.sizes.length ? p.sizes : ["All Size"];
      const colorCount = p.colors.length;
      const totalStock = p.stock * sizes.length * colorCount;
      productRows.push({
        id: p.id, category_id: p.category_id, brand_id: p.brand_id, name: p.name, slug: p.slug, sku: p.sku,
        short_description: p.short, description: p.desc, price: p.price, sale_price: p.sale_price,
        weight: p.weight, stock: totalStock, is_featured: p.featured, status: "active",
        rating_avg: p.rating, review_count: p.reviews, sold_count: p.sold,
        created_at: daysAgo(p.created), updated_at: now,
      });

      p.images.forEach((photo, index) => {
        imageRows.push({
          id: imageId++, product_id: p.id, url: img(photo), alt: `${p.name}${index === 0 ? "" : " — detail"}`,
          is_primary: index === 0, sort_order: index, created_at: now, updated_at: now,
        });
      });

      for (const color of p.colors) {
        for (const size of sizes) {
          const colorCode = color.name.replace(/[^A-Za-z]/g, "").slice(0, 4).toUpperCase() || "STD";
          const sizeCode = size.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
          variantRows.push({
            id: variantId++, product_id: p.id, sku: `${p.sku}-${colorCode}-${sizeCode}`,
            size: p.sizes.length ? size : null, color: color.name, color_hex: color.hex,
            price: null, stock: p.stock, is_active: true, created_at: now, updated_at: now,
          });
        }
      }

      attributeValueRows.push(
        { id: attributeValueId++, product_id: p.id, attribute_id: 1, value: p.category_id === 5 ? "Leather / Textile" : "Premium Cotton Blend", sort_order: 0, created_at: now, updated_at: now },
        { id: attributeValueId++, product_id: p.id, attribute_id: 2, value: "Dry clean atau hand wash dengan air dingin.", sort_order: 1, created_at: now, updated_at: now },
      );
    }

    await queryInterface.bulkInsert("products", productRows);
    await queryInterface.bulkInsert("product_images", imageRows);
    await queryInterface.bulkInsert("product_variants", variantRows);
    await queryInterface.bulkInsert("product_attribute_values", attributeValueRows);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("product_attribute_values", null, {});
    await queryInterface.bulkDelete("product_variants", null, {});
    await queryInterface.bulkDelete("product_images", null, {});
    await queryInterface.bulkDelete("products", null, {});
    await queryInterface.bulkDelete("product_attributes", null, {});
    await queryInterface.bulkDelete("brands", null, {});
    await queryInterface.bulkDelete("categories", null, {});
  },
};
