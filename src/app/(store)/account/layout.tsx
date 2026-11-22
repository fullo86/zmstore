import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AccountNav } from "@/components/store/account-nav";
import { VerificationBanner } from "@/components/store/verification-banner";

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/account");
  if (["SUPER_ADMIN", "ADMIN", "STAFF"].includes(user.role)) redirect("/admin/dashboard");

  return (
    <div className="container-page py-10">
      <div className="grid gap-8 lg:grid-cols-[14rem_1fr]">
        <aside>
          <div className="mb-5 border border-ink/10 bg-white p-4">
            <p className="label-overline text-gold-dark">Akun Saya</p>
            <p className="mt-1 truncate font-display text-xl">{user.name}</p>
            <p className="truncate text-xs text-muted">{user.email}</p>
          </div>
          <AccountNav />
        </aside>
        <div className="min-w-0">
          {!user.emailVerified && <VerificationBanner email={user.email} />}
          {children}
        </div>
      </div>
    </div>
  );
}
