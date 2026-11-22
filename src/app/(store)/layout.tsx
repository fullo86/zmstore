import { getCurrentUser } from "@/lib/auth";
import { getCartCount } from "@/services/cart.service";
import { SiteHeader } from "@/components/store/site-header";
import { SiteFooter } from "@/components/store/site-footer";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [user, cartCount] = await Promise.all([getCurrentUser(), getCartCount()]);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader user={user} cartCount={cartCount} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
