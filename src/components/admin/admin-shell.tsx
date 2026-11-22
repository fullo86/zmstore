"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, ShoppingBag, Tags, FolderTree, Boxes, ClipboardList,
  CreditCard, Truck, Users, TicketPercent, Image as ImageIcon, Star,
  BarChart3, Settings, ShieldCheck, ScrollText, Store, LogOut, Menu, X, Mail,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/actions/auth";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const GROUPS: NavGroup[] = [
  {
    title: "Utama",
    items: [{ href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, permission: "dashboard.view" }],
  },
  {
    title: "Katalog",
    items: [
      { href: "/admin/products", label: "Produk", icon: ShoppingBag, permission: "products.view" },
      { href: "/admin/categories", label: "Kategori", icon: FolderTree, permission: "categories.manage" },
      { href: "/admin/brands", label: "Brand", icon: Tags, permission: "brands.manage" },
      { href: "/admin/inventory", label: "Inventori", icon: Boxes, permission: "inventory.manage" },
    ],
  },
  {
    title: "Penjualan",
    items: [
      { href: "/admin/orders", label: "Pesanan", icon: ClipboardList, permission: "orders.view" },
      { href: "/admin/payments", label: "Pembayaran", icon: CreditCard, permission: "payments.view" },
      { href: "/admin/shipping", label: "Pengiriman", icon: Truck, permission: "shipping.manage" },
      { href: "/admin/customers", label: "Pelanggan", icon: Users, permission: "customers.view" },
    ],
  },
  {
    title: "Pemasaran",
    items: [
      { href: "/admin/coupons", label: "Kupon", icon: TicketPercent, permission: "coupons.manage" },
      { href: "/admin/banners", label: "Banner", icon: ImageIcon, permission: "banners.manage" },
      { href: "/admin/reviews", label: "Ulasan", icon: Star, permission: "reviews.manage" },
    ],
  },
  {
    title: "Laporan & Sistem",
    items: [
      { href: "/admin/reports", label: "Laporan", icon: BarChart3, permission: "reports.view" },
      { href: "/admin/settings", label: "Pengaturan", icon: Settings, permission: "settings.manage" },
      { href: "/admin/staff", label: "Staf & Akses", icon: ShieldCheck, permission: "staff.manage" },
      { href: "/admin/activity-logs", label: "Log Aktivitas", icon: ScrollText },
      { href: "/admin/email-logs", label: "Log Email", icon: Mail, permission: "email_logs.view" },
    ],
  },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; roleLabel: string; permissions: string[]; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const allowed = (permission?: string) =>
    !permission || user.role === "SUPER_ADMIN" || user.permissions.includes(permission);

  const groups = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => allowed(item.permission)),
  })).filter((group) => group.items.length > 0);

  const current = groups.flatMap((group) => group.items).find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );

  const sidebar = (
    <div className="flex h-full flex-col bg-ink text-cream">
      <div className="flex h-16 items-center justify-between border-b border-cream/10 px-5">
        <Link href="/admin/dashboard" className="font-display text-xl tracking-[0.22em]">
          ZMSTORE
        </Link>
        <button type="button" onClick={() => setOpen(false)} className="text-cream/70 hover:text-cream lg:hidden" aria-label="Tutup menu">
          <X className="size-5" />
        </button>
      </div>

      <nav className="hide-scrollbar flex-1 overflow-y-auto px-3 py-5">
        {groups.map((group) => (
          <div key={group.title} className="mb-6">
            <p className="px-3 text-[0.58rem] font-semibold uppercase tracking-[0.2em] text-cream/35">{group.title}</p>
            <div className="mt-2 space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 text-[0.74rem] font-medium tracking-[0.02em] transition-colors",
                      active ? "bg-cream/10 text-gold" : "text-cream/65 hover:bg-cream/5 hover:text-cream",
                    )}
                  >
                    <item.icon className="size-4 shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-cream/10 p-4">
        <p className="truncate text-xs font-medium">{user.name}</p>
        <p className="truncate text-[0.62rem] text-cream/45">{user.email}</p>
        <p className="mt-1 text-[0.58rem] uppercase tracking-[0.16em] text-gold/80">{user.roleLabel}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-1.5 text-[0.65rem] text-cream/55 hover:text-cream">
            <Store className="size-3.5" /> Lihat Toko
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="flex items-center gap-1.5 text-[0.65rem] text-cream/55 hover:text-danger">
              <LogOut className="size-3.5" /> Keluar
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-sand/40">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} aria-label="Tutup" />
          <div className="relative h-full w-64">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-ink/10 bg-cream/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setOpen(true)} className="flex size-9 items-center justify-center border border-ink/15 lg:hidden" aria-label="Buka menu">
              <Menu className="size-5" />
            </button>
            <div>
              <p className="text-[0.58rem] uppercase tracking-[0.18em] text-muted">Admin Panel</p>
              <h1 className="font-display text-lg leading-tight">{current?.label ?? "Dashboard"}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/" className="hidden items-center gap-2 border border-ink/15 px-3 py-2 text-[0.62rem] font-semibold uppercase tracking-[0.1em] hover:border-ink sm:flex">
              <Store className="size-3.5" /> Toko
            </Link>
            <div className="flex size-9 items-center justify-center bg-ink text-xs font-semibold text-cream">
              {user.name.slice(0, 1).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
