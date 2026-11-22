import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  emailLogFindOne: vi.fn(),
  orderFindByPk: vi.fn(),
  sendMail: vi.fn(),
  getStoreSettings: vi.fn(),
  getEmailBrand: vi.fn(),
}));

vi.mock("next/server", () => ({ after: (callback: () => void) => callback() }));

vi.mock("@/models", () => ({
  Order: { findByPk: mocks.orderFindByPk },
  OrderItem: {},
  Payment: {},
  Shipment: {},
  OrderStatusHistory: {},
  Refund: { findOne: vi.fn() },
  EmailLog: { findOne: mocks.emailLogFindOne },
  User: {},
}));

vi.mock("@/lib/mailer", () => ({
  sendMail: mocks.sendMail,
  queueMail: vi.fn(),
}));
vi.mock("@/lib/settings", () => ({ getStoreSettings: mocks.getStoreSettings }));
vi.mock("@/lib/email/brand", () => ({ getEmailBrand: mocks.getEmailBrand }));

import { sendOrderEmail } from "@/services/notification.service";

const brand = {
  name: "ZMSTORE",
  email: "hello@zmstore.id",
  phone: "0812",
  address: "Jakarta",
  appUrl: "https://zmstore.id",
};

const settings = {
  notify_admin_new_order: "true",
  store_email: "hello@zmstore.id",
  store_name: "ZMSTORE",
  store_description: "Toko",
  store_phone: "0812",
  store_address: "Jakarta",
  store_tagline: "Modern",
};

function makeOrder() {
  return {
    id: 1,
    order_number: "LMR-2026-0001",
    status: "PENDING",
    payment_status: "UNPAID",
    customer_name: "Budi Santoso",
    customer_email: "budi@example.com",
    customer_phone: "08123456789",
    subtotal: 200_000,
    discount: 0,
    coupon_code: null,
    shipping_cost: 20_000,
    tax: 0,
    grand_total: 220_000,
    shipping_method: "courier",
    shipping_courier: "jne",
    shipping_service: "REG",
    shipping_etd: "2-3",
    shipping_address: {
      recipient_name: "Budi Santoso",
      address: "Jl. Melati No. 1",
      district_name: "Kebayoran Baru",
      city_name: "Jakarta Selatan",
      province_name: "DKI Jakarta",
      postal_code: "12110",
    },
    notes: null,
    expires_at: new Date("2026-01-02T10:00:00Z"),
    paid_at: null,
    cancelled_at: null,
    created_at: new Date("2026-01-01T10:00:00Z"),
    items: [],
    payments: [
      {
        method_label: "BCA Virtual Account",
        payment_type: "bank_transfer",
        va_number: "1234567890",
        bill_key: null,
        biller_code: null,
        store: null,
        payment_code: null,
        expiry_time: new Date("2026-01-02T10:00:00Z"),
        qr_url: null,
        deeplink_url: null,
      },
    ],
    shipment: null,
    statusHistory: [],
    user: { email: "budi@example.com" },
  };
}

beforeEach(() => {
  mocks.emailLogFindOne.mockReset();
  mocks.orderFindByPk.mockReset();
  mocks.sendMail.mockReset().mockResolvedValue({ ok: true, status: "SENT" });
  mocks.getStoreSettings.mockReset().mockResolvedValue(settings);
  mocks.getEmailBrand.mockReset().mockResolvedValue(brand);
});

describe("sendOrderEmail idempotency", () => {
  it("skips an order email that was already SENT/SKIPPED", async () => {
    mocks.emailLogFindOne.mockResolvedValue({ id: 10, status: "SENT" });

    const result = await sendOrderEmail(1, "payment-success");

    expect(result).toMatchObject({ ok: true, status: "SKIPPED" });
    expect(mocks.orderFindByPk).not.toHaveBeenCalled();
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it("sends the first time and skips the duplicate", async () => {
    mocks.emailLogFindOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 11, status: "SENT" });
    mocks.orderFindByPk.mockResolvedValue(makeOrder());

    const first = await sendOrderEmail(1, "payment-success");
    const second = await sendOrderEmail(1, "payment-success");

    expect(first).toMatchObject({ ok: true, status: "SENT" });
    expect(second).toMatchObject({ ok: true, status: "SKIPPED" });
    expect(mocks.sendMail).toHaveBeenCalledTimes(1);
    expect(mocks.sendMail.mock.calls[0][0]).toMatchObject({
      to: "budi@example.com",
      subject: "Pembayaran berhasil — LMR-2026-0001",
      meta: { orderId: 1, template: "payment-success" },
    });
  });

  it("allows a forced resend regardless of the log", async () => {
    mocks.orderFindByPk.mockResolvedValue(makeOrder());

    const result = await sendOrderEmail(1, "payment-success", { force: true });

    expect(result).toMatchObject({ ok: true, status: "SENT" });
    expect(mocks.emailLogFindOne).not.toHaveBeenCalled();
  });
});

describe("sendOrderEmail admin notifications", () => {
  it("skips admin email when notify_admin_new_order is disabled", async () => {
    mocks.emailLogFindOne.mockResolvedValue(null);
    mocks.orderFindByPk.mockResolvedValue(makeOrder());
    mocks.getStoreSettings.mockResolvedValue({ ...settings, notify_admin_new_order: "false" });

    const result = await sendOrderEmail(1, "admin-new-order");

    expect(result).toMatchObject({ ok: true, status: "SKIPPED" });
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it("sends admin email to store_email with reply-to", async () => {
    mocks.emailLogFindOne.mockResolvedValue(null);
    mocks.orderFindByPk.mockResolvedValue(makeOrder());

    const result = await sendOrderEmail(1, "admin-new-order");

    expect(result).toMatchObject({ ok: true, status: "SENT" });
    expect(mocks.sendMail.mock.calls[0][0]).toMatchObject({
      to: "hello@zmstore.id",
      subject: "[Pesanan Baru] LMR-2026-0001 — Budi Santoso",
      replyTo: "hello@zmstore.id",
    });
  });
});

describe("sendOrderEmail validation", () => {
  it("rejects unknown templates without touching the database", async () => {
    const result = await sendOrderEmail(1, "not-a-template");
    expect(result).toMatchObject({ ok: false, status: "FAILED" });
    expect(mocks.emailLogFindOne).not.toHaveBeenCalled();
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });

  it("returns FAILED when the order no longer exists", async () => {
    mocks.emailLogFindOne.mockResolvedValue(null);
    mocks.orderFindByPk.mockResolvedValue(null);

    const result = await sendOrderEmail(999, "payment-success");
    expect(result).toMatchObject({ ok: false, status: "FAILED" });
    expect(mocks.sendMail).not.toHaveBeenCalled();
  });
});
