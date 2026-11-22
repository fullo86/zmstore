import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  destroy: vi.fn(),
  findOne: vi.fn(),
  transaction: vi.fn(),
  queueMail: vi.fn(),
  getEmailBrand: vi.fn(),
}));

vi.mock("@/models", () => ({
  sequelize: { transaction: mocks.transaction },
  EmailVerificationToken: {
    create: mocks.create,
    destroy: mocks.destroy,
    findOne: mocks.findOne,
  },
  User: {},
}));

vi.mock("@/lib/mailer", () => ({ queueMail: mocks.queueMail }));
vi.mock("@/lib/email/brand", () => ({ getEmailBrand: mocks.getEmailBrand }));

import {
  issueVerificationToken,
  verifyEmailToken,
  VERIFICATION_TOKEN_TTL_HOURS,
} from "@/services/verification.service";

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

beforeEach(() => {
  mocks.create.mockReset().mockResolvedValue({});
  mocks.destroy.mockReset().mockResolvedValue(0);
  mocks.findOne.mockReset();
  mocks.transaction.mockReset().mockImplementation(async (callback: (t: unknown) => unknown) => callback({}));
  mocks.queueMail.mockReset();
  mocks.getEmailBrand.mockReset().mockResolvedValue({
    name: "ZMSTORE",
    email: "hello@zmstore.id",
    phone: "0812",
    address: "Jakarta",
    appUrl: "http://localhost:3000",
  });
});

describe("issueVerificationToken", () => {
  it("stores only a SHA-256 hash with a 24 hour expiry", async () => {
    const before = Date.now();
    const raw = await issueVerificationToken(7);
    const after = Date.now();

    expect(raw).toMatch(/^[a-f0-9]{64}$/);
    expect(mocks.destroy).toHaveBeenCalledWith(
      expect.objectContaining({ where: expect.objectContaining({ user_id: 7 }) }),
    );

    const payload = mocks.create.mock.calls[0][0] as { token_hash: string; expires_at: Date };
    expect(payload.token_hash).toBe(sha256(raw));
    expect(payload.token_hash).not.toBe(raw);

    const expiresAt = payload.expires_at.getTime();
    const ttl = VERIFICATION_TOKEN_TTL_HOURS * 60 * 60 * 1000;
    expect(expiresAt).toBeGreaterThanOrEqual(before + ttl);
    expect(expiresAt).toBeLessThanOrEqual(after + ttl);
    expect(VERIFICATION_TOKEN_TTL_HOURS).toBe(24);
  });
});

describe("verifyEmailToken", () => {
  it("rejects a token that is too short without querying the database", async () => {
    const result = await verifyEmailToken("short");
    expect(result.status).toBe("invalid");
    expect(mocks.findOne).not.toHaveBeenCalled();
  });

  it("returns invalid when the token hash is unknown", async () => {
    mocks.findOne.mockResolvedValue(null);
    await expect(verifyEmailToken("a".repeat(64))).resolves.toEqual({ status: "invalid" });
  });

  it("returns expired without marking the user as verified", async () => {
    const tokenUpdate = vi.fn();
    mocks.findOne.mockResolvedValue({
      used_at: null,
      expires_at: new Date(Date.now() - 1000),
      update: tokenUpdate,
      user: { name: "Budi", email: "budi@example.com", email_verified_at: null },
    });

    const result = await verifyEmailToken("b".repeat(64));
    expect(result.status).toBe("expired");
    expect(tokenUpdate).not.toHaveBeenCalled();
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("returns already for a used token on a verified account", async () => {
    mocks.findOne.mockResolvedValue({
      used_at: new Date(),
      expires_at: new Date(Date.now() + 60_000),
      update: vi.fn(),
      user: { name: "Budi", email: "budi@example.com", email_verified_at: new Date() },
    });

    const result = await verifyEmailToken("c".repeat(64));
    expect(result.status).toBe("already");
    expect(mocks.transaction).not.toHaveBeenCalled();
  });

  it("marks the token used and verifies the user in one transaction", async () => {
    const tokenUpdate = vi.fn().mockResolvedValue(undefined);
    const userUpdate = vi.fn().mockResolvedValue(undefined);
    mocks.findOne.mockResolvedValue({
      used_at: null,
      expires_at: new Date(Date.now() + 60_000),
      update: tokenUpdate,
      user: {
        name: "Budi",
        email: "budi@example.com",
        email_verified_at: null,
        update: userUpdate,
      },
    });

    const result = await verifyEmailToken("d".repeat(64));

    expect(result).toMatchObject({ status: "success", name: "Budi", email: "budi@example.com" });
    expect(mocks.transaction).toHaveBeenCalledTimes(1);
    expect(tokenUpdate).toHaveBeenCalledWith(
      { used_at: expect.any(Date) },
      expect.objectContaining({ transaction: expect.anything() }),
    );
    expect(userUpdate).toHaveBeenCalledWith(
      { email_verified_at: expect.any(Date) },
      expect.objectContaining({ transaction: expect.anything() }),
    );
    expect(mocks.queueMail).toHaveBeenCalledTimes(1);
    expect(mocks.queueMail.mock.calls[0][0]).toMatchObject({
      to: "budi@example.com",
      meta: { template: "welcome" },
    });
  });
});
