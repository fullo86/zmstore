"use strict";

/**
 * Demo transaksi lengkap (order, item, pembayaran, pengiriman, riwayat status, ulasan,
 * inventory log, log aktivitas) supaya dashboard dan storefront langsung berisi data.
 * Data pembayaran di sini adalah DATA DEMO, bukan transaksi Midtrans nyata.
 */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const at = (daysAgo, hour = 10) => {
      const d = new Date(now.getTime() - daysAgo * 86_400_000);
      d.setHours(hour, 0, 0, 0);
      return d;
    };
    const plus = (date, hours) => new Date(date.getTime() + hours * 3_600_000);

    const products = {
      1: { name: "Denim Trucker Jacket", sku: "LMR-DNM-001", price: 689000, weight: 800, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80" },
      2: { name: "Green Button Midi Dress", sku: "LMR-DRS-002", price: 749000, weight: 400, image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=1200&q=80" },
      3: { name: "White Linen Belted Dress", sku: "LMR-DRS-003", price: 689000, weight: 380, image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1200&q=80" },
      4: { name: "Tortoiseshell Drop Earrings", sku: "LMR-ACC-004", price: 199000, weight: 80, image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80" },
      5: { name: "Leather Lace-Up Boots", sku: "LMR-SHO-005", price: 1299000, weight: 1100, image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80" },
      6: { name: "Tan Leather Wallet", sku: "LMR-ACC-006", price: 399000, weight: 150, image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80" },
      8: { name: "Round Rattan Crossbody Bag", sku: "LMR-BAG-008", price: 569000, weight: 450, image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80" },
      9: { name: "Relaxed Light-Wash Jeans", sku: "LMR-DNM-009", price: 649000, weight: 750, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80" },
      11: { name: "Minimalist Leather Watch", sku: "LMR-ACC-011", price: 1299000, weight: 200, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80" },
      12: { name: "Structured Wool Blazer", sku: "LMR-OUT-012", price: 949000, weight: 900, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80" },
      13: { name: "Classic White Sneakers", sku: "LMR-SHO-013", price: 899000, weight: 950, image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=1200&q=80" },
      14: { name: "Pleated Midi Skirt", sku: "LMR-SKT-014", price: 599000, weight: 350, image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80" },
      15: { name: "Oversized Cotton Shirt", sku: "LMR-SHT-015", price: 459000, weight: 400, image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80" },
      16: { name: "Mini Leather Tote", sku: "LMR-BAG-016", price: 1199000, weight: 700, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80" },
      18: { name: "Sculptural Gold Necklace", sku: "LMR-ACC-018", price: 549000, weight: 90, image: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80" },
    };

    const customers = {
      4: { name: "Anindya Kirana", email: "customer@zmstore.id", phone: "081234567890", city: "Jakarta Selatan", province: "DKI Jakarta", district: "Kebayoran Baru", districtId: "1507", postal: "12190", address: "Jl. Senopati No. 45, RT 03/RW 02, Senayan" },
      5: { name: "Raka Pratama", email: "raka@example.com", phone: "081298765432", city: "Bandung", province: "Jawa Barat", district: "Bandung Wetan", districtId: "1521", postal: "40115", address: "Jl. Citarum No. 18, Citarum" },
      6: { name: "Salsabila Putri", email: "salsa@example.com", phone: "081377788899", city: "Surabaya", province: "Jawa Timur", district: "Gubeng", districtId: "1530", postal: "60286", address: "Jl. Airlangga No. 7, Gubeng" },
      7: { name: "Dimas Arya", email: "dimas@example.com", phone: "081455566677", city: "Yogyakarta", province: "DI Yogyakarta", district: "Gondokusuman", districtId: "1580", postal: "55225", address: "Jl. Baciro No. 21, Gondokusuman" },
      8: { name: "Nadia Prameswari", email: "nadia@example.com", phone: "081511122233", city: "Denpasar", province: "Bali", district: "Denpasar Barat", districtId: "1550", postal: "80113", address: "Jl. Dauh Puri No. 9, Denpasar Barat" },
    };

    const orders = [
      { id: 1, number: "LMR-20261110-A1B2C3", user: 4, status: "COMPLETED", payStatus: "PAID", items: [[2, 1, "Sage Green / S"], [4, 1, "Amber / All Size"]], shipping: 19000, discount: 94800, coupon: 1, created: at(10), courier: "jne", service: "REG", etd: "2-3 hari" },
      { id: 2, number: "LMR-20261112-D4E5F6", user: 5, status: "SHIPPED", payStatus: "PAID", items: [[1, 1, "Medium Indigo / L"], [9, 1, "Light Wash / 32"]], shipping: 28000, discount: 0, coupon: null, created: at(8), courier: "sicepat", service: "REG", etd: "1-2 hari" },
      { id: 3, number: "LMR-20261115-G7H8I9", user: 6, status: "PROCESSING", payStatus: "PAID", items: [[13, 1, "White / 39"], [6, 1, "Tan / All Size"]], shipping: 35000, discount: 50000, coupon: 2, created: at(5), courier: "jnt", service: "EZ", etd: "2-3 hari" },
      { id: 4, number: "LMR-20261118-J1K2L3", user: 7, status: "PENDING", payStatus: "PENDING", items: [[12, 1, "Charcoal / M"]], shipping: 31000, discount: 189800, coupon: 3, created: at(2), courier: "jne", service: "REG", etd: "2-3 hari" },
      { id: 5, number: "LMR-20261119-M4N5O6", user: 8, status: "PENDING", payStatus: "PENDING", items: [[16, 1, "Espresso / One Size"]], shipping: 0, discount: 0, coupon: null, created: at(1), courier: "anteraja", service: "REG", etd: "2-3 hari" },
      { id: 6, number: "LMR-20261111-P7Q8R9", user: null, guest: { name: "Guest Shopper", email: "guest@example.com", phone: "081200001111", city: "Medan", province: "Sumatera Utara", district: "Medan Baru", districtId: "1560", postal: "20153", address: "Jl. Petisah Hulu No. 3" }, status: "CANCELLED", payStatus: "EXPIRED", items: [[5, 1, "Cognac / 41"]], shipping: 42000, discount: 0, coupon: null, created: at(9), courier: "jne", service: "REG", etd: "3-5 hari" },
      { id: 7, number: "LMR-20261114-S1T2U3", user: 4, status: "DELIVERED", payStatus: "PAID", items: [[18, 1, "Gold / All Size"], [14, 1, "Oat / M"]], shipping: 19000, discount: 0, coupon: null, created: at(6), courier: "jne", service: "REG", etd: "2-3 hari" },
      { id: 8, number: "LMR-20261116-V4W5X6", user: 5, status: "PACKED", payStatus: "PAID", items: [[3, 1, "Ivory / M"], [11, 1, "Brown / All Size"]], shipping: 28000, discount: 0, coupon: null, created: at(4), courier: "sicepat", service: "BEST", etd: "1-2 hari" },
      { id: 9, number: "LMR-20261120-X7Y8Z9", user: 6, status: "PENDING", payStatus: "UNPAID", items: [[15, 2, "White / L"]], shipping: 35000, discount: 137700, coupon: 4, created: at(0, 9), courier: "jnt", service: "EZ", etd: "2-3 hari" },
      { id: 10, number: "LMR-20261108-B1C2D3", user: 8, status: "COMPLETED", payStatus: "PAID", items: [[8, 1, "Natural / One Size"], [4, 1, "Amber / All Size"]], shipping: 19000, discount: 0, coupon: null, created: at(12), courier: "jne", service: "REG", etd: "2-3 hari" },
    ];

    const orderRows = [];
    const orderItemRows = [];
    const historyRows = [];
    let orderItemId = 1;

    for (const o of orders) {
      const cust = o.guest || customers[o.user];
      const subtotal = o.items.reduce((sum, [pid, qty]) => sum + products[pid].price * qty, 0);
      const weight = o.items.reduce((sum, [pid, qty]) => sum + products[pid].weight * qty, 0);
      const total = subtotal - o.discount + o.shipping;

      orderRows.push({
        id: o.id, order_number: o.number, user_id: o.user,
        status: o.status, payment_status: o.payStatus,
        customer_name: cust.name, customer_email: cust.email, customer_phone: cust.phone,
        shipping_address: JSON.stringify({
          recipient_name: cust.name, phone: cust.phone, email: cust.email,
          province_id: null, province_name: cust.province, city_id: null, city_name: cust.city,
          district_id: cust.districtId, district_name: cust.district, postal_code: cust.postal,
          address: cust.address, label: "Rumah",
        }),
        shipping_method: "courier", shipping_courier: o.courier, shipping_service: o.service,
        shipping_etd: o.etd, shipping_cost: o.shipping, subtotal, discount: o.discount, tax: 0,
        grand_total: total, weight, coupon_id: o.coupon, coupon_code: o.coupon ? { 1: "WELCOME10", 2: "HEMAT50K", 3: "ZMSTORE20", 4: "WEEKEND15" }[o.coupon] : null,
        notes: o.id === 9 ? "Tolong kemas sebagai hadiah." : null,
        paid_at: o.payStatus === "PAID" ? plus(o.created, 1) : null,
        expires_at: o.payStatus === "PENDING" ? plus(o.created, 24) : null,
        completed_at: o.status === "COMPLETED" ? plus(o.created, 72) : null,
        cancelled_at: o.status === "CANCELLED" ? plus(o.created, 26) : null,
        created_at: o.created, updated_at: o.created,
      });

      for (const [pid, qty, variantLabel] of o.items) {
        const p = products[pid];
        orderItemRows.push({
          id: orderItemId++, order_id: o.id, product_id: pid, variant_id: null,
          product_name: p.name, product_sku: p.sku, variant_label: variantLabel, image: p.image,
          unit_price: p.price, quantity: qty, total_price: p.price * qty, weight: p.weight,
          created_at: o.created, updated_at: o.created,
        });
      }

      historyRows.push({ order_id: o.id, status: "PENDING", note: "Pesanan dibuat", changed_by: null, created_at: o.created, updated_at: o.created });
      if (o.payStatus === "PAID") {
        historyRows.push({ order_id: o.id, status: "PROCESSING", note: "Pembayaran diterima", changed_by: 2, created_at: plus(o.created, 1), updated_at: plus(o.created, 1) });
      }
      if (["PACKED", "SHIPPED", "DELIVERED", "COMPLETED"].includes(o.status)) {
        historyRows.push({ order_id: o.id, status: "PACKED", note: "Pesanan dikemas", changed_by: 3, created_at: plus(o.created, 20), updated_at: plus(o.created, 20) });
      }
      if (["SHIPPED", "DELIVERED", "COMPLETED"].includes(o.status)) {
        historyRows.push({ order_id: o.id, status: "SHIPPED", note: "Paket diserahkan ke kurir", changed_by: 3, created_at: plus(o.created, 30), updated_at: plus(o.created, 30) });
      }
      if (["DELIVERED", "COMPLETED"].includes(o.status)) {
        historyRows.push({ order_id: o.id, status: "DELIVERED", note: "Paket diterima customer", changed_by: 3, created_at: plus(o.created, 60), updated_at: plus(o.created, 60) });
      }
      if (o.status === "COMPLETED") {
        historyRows.push({ order_id: o.id, status: "COMPLETED", note: "Pesanan selesai", changed_by: 2, created_at: plus(o.created, 72), updated_at: plus(o.created, 72) });
      }
      if (o.status === "CANCELLED") {
        historyRows.push({ order_id: o.id, status: "CANCELLED", note: "Pembayaran kedaluwarsa", changed_by: 2, created_at: plus(o.created, 26), updated_at: plus(o.created, 26) });
      }
    }

    await queryInterface.bulkInsert("orders", orderRows);
    await queryInterface.bulkInsert("order_items", orderItemRows);
    await queryInterface.bulkInsert("order_status_histories", historyRows);

    const totals = Object.fromEntries(orderRows.map((o) => [o.id, o.grand_total]));
    const qrisString = "00020101021226670016COM.GOJEK.WWW01189360091400000000000215ID1020261120000000015204481453033605405100005802ID5907ZMSTORE6007JAKARTA61051219062070703A016304ABCD";

    await queryInterface.bulkInsert("payments", [
      { id: 1, order_id: 1, provider: "midtrans", payment_type: "bank_transfer", method_label: "BCA Virtual Account", bank: "bca", va_number: "8808123456789011", provider_order_id: "LMR-20261110-A1B2C3-P1", transaction_id: "demo-trx-001", transaction_status: "settlement", status: "PAID", gross_amount: totals[1], paid_at: at(10, 11), expiry_time: at(9, 10), raw_response: JSON.stringify({ demo: true }), created_at: at(10), updated_at: at(10, 11) },
      { id: 2, order_id: 2, provider: "midtrans", payment_type: "qris", method_label: "QRIS", provider_order_id: "LMR-20261112-D4E5F6-P1", transaction_id: "demo-trx-002", transaction_status: "settlement", status: "PAID", gross_amount: totals[2], qr_string: qrisString, paid_at: at(8, 11), expiry_time: at(7, 10), raw_response: JSON.stringify({ demo: true }), created_at: at(8), updated_at: at(8, 11) },
      { id: 3, order_id: 3, provider: "midtrans", payment_type: "echannel", method_label: "Mandiri Bill Payment", biller_code: "70012", bill_key: "123456789012", provider_order_id: "LMR-20261115-G7H8I9-P1", transaction_id: "demo-trx-003", transaction_status: "settlement", status: "PAID", gross_amount: totals[3], paid_at: at(5, 12), expiry_time: at(4, 10), raw_response: JSON.stringify({ demo: true }), created_at: at(5), updated_at: at(5, 12) },
      { id: 4, order_id: 4, provider: "midtrans", payment_type: "bank_transfer", method_label: "BCA Virtual Account", bank: "bca", va_number: "8808123456789012", provider_order_id: "LMR-20261118-J1K2L3-P1", transaction_id: "demo-trx-004", transaction_status: "pending", status: "PENDING", gross_amount: totals[4], expiry_time: plus(at(2), 24), raw_response: JSON.stringify({ demo: true }), created_at: at(2), updated_at: at(2) },
      { id: 5, order_id: 5, provider: "midtrans", payment_type: "qris", method_label: "QRIS", provider_order_id: "LMR-20261119-M4N5O6-P1", transaction_id: "demo-trx-005", transaction_status: "pending", status: "PENDING", gross_amount: totals[5], qr_string: qrisString, expiry_time: plus(at(1), 24), raw_response: JSON.stringify({ demo: true }), created_at: at(1), updated_at: at(1) },
      { id: 6, order_id: 6, provider: "midtrans", payment_type: "bank_transfer", method_label: "BCA Virtual Account", bank: "bca", va_number: "8808123456789013", provider_order_id: "LMR-20261111-P7Q8R9-P1", transaction_id: "demo-trx-006", transaction_status: "expire", status: "EXPIRED", gross_amount: totals[6], expiry_time: at(8, 10), raw_response: JSON.stringify({ demo: true }), created_at: at(9), updated_at: at(8, 10) },
      { id: 7, order_id: 7, provider: "midtrans", payment_type: "bank_transfer", method_label: "BNI Virtual Account", bank: "bni", va_number: "9888123456789014", provider_order_id: "LMR-20261114-S1T2U3-P1", transaction_id: "demo-trx-007", transaction_status: "settlement", status: "PAID", gross_amount: totals[7], paid_at: at(6, 11), expiry_time: at(5, 10), raw_response: JSON.stringify({ demo: true }), created_at: at(6), updated_at: at(6, 11) },
      { id: 8, order_id: 8, provider: "midtrans", payment_type: "gopay", method_label: "GoPay", deeplink_url: "https://simulator.sandbox.midtrans.com/gopay/partner/app/payment?trx_id=demo", provider_order_id: "LMR-20261116-V4W5X6-P1", transaction_id: "demo-trx-008", transaction_status: "settlement", status: "PAID", gross_amount: totals[8], paid_at: at(4, 11), expiry_time: at(3, 10), raw_response: JSON.stringify({ demo: true }), created_at: at(4), updated_at: at(4, 11) },
      { id: 9, order_id: 10, provider: "midtrans", payment_type: "credit_card", method_label: "Kartu Kredit / Debit", provider_order_id: "LMR-20261108-B1C2D3-P1", transaction_id: "demo-trx-009", transaction_status: "settlement", status: "PAID", gross_amount: totals[10], paid_at: at(12, 11), expiry_time: at(11, 10), raw_response: JSON.stringify({ demo: true }), created_at: at(12), updated_at: at(12, 11) },
    ]);

    await queryInterface.bulkInsert("shipments", [
      { id: 1, order_id: 1, courier: "jne", service: "REG", cost: 19000, tracking_number: "JNE000111222333", status: "DELIVERED", shipped_at: at(9), delivered_at: at(8), destination: JSON.stringify({ city: "Jakarta Selatan" }), created_at: at(10), updated_at: at(8) },
      { id: 2, order_id: 2, courier: "sicepat", service: "REG", cost: 28000, tracking_number: "SC000444555666", status: "IN_TRANSIT", shipped_at: at(6), delivered_at: null, destination: JSON.stringify({ city: "Bandung" }), created_at: at(8), updated_at: at(6) },
      { id: 3, order_id: 3, courier: "jnt", service: "EZ", cost: 35000, tracking_number: null, status: "PENDING", shipped_at: null, delivered_at: null, destination: JSON.stringify({ city: "Surabaya" }), created_at: at(5), updated_at: at(5) },
      { id: 4, order_id: 7, courier: "jne", service: "REG", cost: 19000, tracking_number: "JNE000777888999", status: "DELIVERED", shipped_at: at(5), delivered_at: at(4), destination: JSON.stringify({ city: "Jakarta Selatan" }), created_at: at(6), updated_at: at(4) },
      { id: 5, order_id: 8, courier: "sicepat", service: "BEST", cost: 28000, tracking_number: "SC000777888999", status: "PENDING", shipped_at: null, delivered_at: null, destination: JSON.stringify({ city: "Bandung" }), created_at: at(4), updated_at: at(4) },
    ]);

    await queryInterface.bulkInsert("coupon_usages", [
      { id: 1, coupon_id: 1, user_id: 4, order_id: 1, discount_amount: 94800, used_at: at(10), created_at: at(10), updated_at: at(10) },
      { id: 2, coupon_id: 2, user_id: 6, order_id: 3, discount_amount: 50000, used_at: at(5), created_at: at(5), updated_at: at(5) },
      { id: 3, coupon_id: 3, user_id: 7, order_id: 4, discount_amount: 189800, used_at: at(2), created_at: at(2), updated_at: at(2) },
      { id: 4, coupon_id: 4, user_id: 6, order_id: 9, discount_amount: 137700, used_at: at(0), created_at: at(0), updated_at: at(0) },
    ]);

    await queryInterface.bulkInsert("reviews", [
      { id: 1, product_id: 2, user_id: 4, order_item_id: 1, rating: 5, title: "Bahan jatuh dan nyaman", comment: "Warna sage-nya cantik banget, pas untuk acara kantor maupun dinner. Ukuran sesuai chart.", status: "approved", created_at: at(7), updated_at: at(7) },
      { id: 2, product_id: 4, user_id: 4, order_item_id: 2, rating: 4, title: "Ringan dipakai seharian", comment: "Motifnya unik dan ringan. Kaitnya aman untuk telinga sensitif.", status: "approved", created_at: at(7), updated_at: at(7) },
      { id: 3, product_id: 1, user_id: 5, order_item_id: 3, rating: 5, title: "Denim favorit", comment: "Potongan boxy-nya pas, bahan tebal tapi tidak kaku. Worth it.", status: "approved", created_at: at(5), updated_at: at(5) },
      { id: 4, product_id: 9, user_id: 5, order_item_id: 4, rating: 5, title: "Fit-nya bagus", comment: "Relaxed fit yang tidak terlalu longgar. Panjangnya pas untuk 175cm.", status: "approved", created_at: at(5), updated_at: at(5) },
      { id: 5, product_id: 13, user_id: 6, order_item_id: 5, rating: 4, title: "Putihnya bersih", comment: "Nyaman untuk jalan jauh. Satu ukuran lebih besar dari biasanya.", status: "approved", created_at: at(3), updated_at: at(3) },
      { id: 6, product_id: 18, user_id: 4, order_item_id: 10, rating: 5, title: "Elegan", comment: "Pendant-nya unik, cocok dipadukan dengan kemeja putih.", status: "approved", created_at: at(3), updated_at: at(3) },
      { id: 7, product_id: 14, user_id: 4, order_item_id: 11, rating: 4, title: "Rok andalan", comment: "Plisketnya rapi dan tidak mudah kusut. Pinggang elastis nyaman.", status: "approved", created_at: at(3), updated_at: at(3) },
      { id: 8, product_id: 8, user_id: 8, order_item_id: 15, rating: 5, title: "Cantik untuk liburan", comment: "Anyamannya rapi, muat barang penting. Banyak yang tanya beli di mana.", status: "approved", created_at: at(9), updated_at: at(9) },
    ]);

    await queryInterface.bulkInsert("inventory_transactions", [
      { id: 1, product_id: 2, variant_id: null, type: "out", quantity: 1, stock_before: 24, stock_after: 23, reference: "LMR-20261110-A1B2C3", note: "Penjualan", user_id: 2, created_at: at(10), updated_at: at(10) },
      { id: 2, product_id: 4, variant_id: null, type: "out", quantity: 1, stock_before: 25, stock_after: 24, reference: "LMR-20261110-A1B2C3", note: "Penjualan", user_id: 2, created_at: at(10), updated_at: at(10) },
      { id: 3, product_id: 1, variant_id: null, type: "out", quantity: 1, stock_before: 33, stock_after: 32, reference: "LMR-20261112-D4E5F6", note: "Penjualan", user_id: 2, created_at: at(8), updated_at: at(8) },
      { id: 4, product_id: 1, variant_id: null, type: "in", quantity: 20, stock_before: 32, stock_after: 52, reference: "PO-2026-11", note: "Restock dari supplier", user_id: 3, created_at: at(6), updated_at: at(6) },
      { id: 5, product_id: 12, variant_id: null, type: "adjustment", quantity: -2, stock_before: 14, stock_after: 12, reference: "ADJ-001", note: "Koreksi stok setelah stock opname", user_id: 3, created_at: at(3), updated_at: at(3) },
    ]);

    await queryInterface.bulkInsert("activity_logs", [
      { id: 1, user_id: 2, action: "auth.login", subject_type: "User", subject_id: "2", description: "Admin login ke dashboard", ip: "127.0.0.1", user_agent: "Seeder", properties: null, created_at: at(2), updated_at: at(2) },
      { id: 2, user_id: 2, action: "order.status.update", subject_type: "Order", subject_id: "2", description: "Status pesanan diubah menjadi SHIPPED", ip: "127.0.0.1", user_agent: "Seeder", properties: JSON.stringify({ from: "PACKED", to: "SHIPPED" }), created_at: at(6), updated_at: at(6) },
      { id: 3, user_id: 3, action: "inventory.adjust", subject_type: "Product", subject_id: "12", description: "Adjustment stok -2", ip: "127.0.0.1", user_agent: "Seeder", properties: JSON.stringify({ before: 14, after: 12 }), created_at: at(3), updated_at: at(3) },
      { id: 4, user_id: 1, action: "coupon.create", subject_type: "Coupon", subject_id: "4", description: "Membuat kupon WEEKEND15", ip: "127.0.0.1", user_agent: "Seeder", properties: null, created_at: at(1), updated_at: at(1) },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete("activity_logs", null, {});
    await queryInterface.bulkDelete("inventory_transactions", null, {});
    await queryInterface.bulkDelete("reviews", null, {});
    await queryInterface.bulkDelete("coupon_usages", null, {});
    await queryInterface.bulkDelete("shipments", null, {});
    await queryInterface.bulkDelete("payments", null, {});
    await queryInterface.bulkDelete("order_status_histories", null, {});
    await queryInterface.bulkDelete("order_items", null, {});
    await queryInterface.bulkDelete("orders", null, {});
  },
};
