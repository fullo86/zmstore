import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";
import { User, Role, Permission } from "@/models";

export const SESSION_COOKIE = "zms_session";
export const LEGACY_SESSION_COOKIE = "lmr_session";
export const SESSION_ISSUER = "zmstore";
export const LEGACY_SESSION_ISSUER = "lumiere-store";
const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari
const secret = new TextEncoder().encode(env.AUTH_SECRET);

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: "active" | "inactive" | "banned";
  emailVerified: boolean;
  role: string;
  roleLabel: string;
  permissions: string[];
}

export async function signSession(userId: number): Promise<string> {
  return new SignJWT({ sub: String(userId) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setIssuer(SESSION_ISSUER)
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secret);
}

export async function readSession(): Promise<number | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value ?? store.get(LEGACY_SESSION_COOKIE)?.value;
  if (!token) return null;

  for (const issuer of [SESSION_ISSUER, LEGACY_SESSION_ISSUER]) {
    try {
      const { payload } = await jwtVerify(token, secret, { issuer });
      const id = Number(payload.sub);
      return Number.isFinite(id) ? id : null;
    } catch {
      // Coba issuer berikutnya (kompatibilitas cookie lama selama transisi rebrand).
    }
  }
  return null;
}

export async function createSession(userId: number) {
  const token = await signSession(userId);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  // Bersihkan cookie lama agar tidak membingungkan saat transisi.
  store.delete(LEGACY_SESSION_COOKIE);
}

export async function destroySession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(LEGACY_SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const userId = await readSession();
  if (!userId) return null;

  const user = await User.findByPk(userId, {
    include: [
      {
        model: Role,
        as: "role",
        include: [
          {
            model: Permission,
            as: "permissions",
            attributes: ["name"],
            through: { attributes: [] },
          },
        ],
      },
    ],
  });

  if (!user || user.status !== "active") return null;
  const role = user.role;
  const permissions = role?.permissions?.map((p: { name: string }) => p.name) ?? [];

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    status: user.status,
    emailVerified: Boolean(user.email_verified_at),
    role: role?.name ?? "CUSTOMER",
    roleLabel: role?.label ?? "Customer",
    permissions,
  };
});

export function isStaff(user: AuthUser | null): boolean {
  return !!user && ["SUPER_ADMIN", "ADMIN", "STAFF"].includes(user.role);
}

export function can(user: AuthUser | null, permission: string): boolean {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return user.permissions.includes(permission);
}

export async function requireCustomer(redirectTo = "/login"): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") redirect(redirectTo);
  return user;
}

export async function requireUser(redirectTo = "/login"): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!user) redirect(redirectTo);
  return user;
}

export async function requireAdmin(permission?: string): Promise<AuthUser> {
  const user = await getCurrentUser();
  if (!isStaff(user)) redirect("/admin/login");
  if (permission && !can(user, permission)) redirect("/admin/dashboard?forbidden=1");
  return user!;
}
