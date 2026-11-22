"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Package, Heart, MapPin, UserRound, MessageSquareText } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/account", label: "Ringkasan", icon: LayoutDashboard },
  { href: "/account/orders", label: "Pesanan", icon: Package },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Alamat", icon: MapPin },
  { href: "/account/reviews", label: "Ulasan", icon: MessageSquareText },
  { href: "/account/profile", label: "Profil", icon: UserRound },
];

export function AccountNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((item) => {
        const active = pathname === item.href || (item.href !== "/account" && pathname.startsWith(item.href));
        return (
          <Link key={item.href} href={item.href} className={cn("flex shrink-0 items-center gap-2.5 px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] transition-colors", active ? "bg-ink text-cream" : "text-ink-soft hover:bg-sand")}>
            <item.icon className="size-4" /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
