import type { Metadata } from "next";
import { requireCustomer } from "@/lib/auth";
import { ProfileForm, PasswordForm } from "@/components/store/account-forms";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const user = await requireCustomer();
  return (
    <div>
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Akun</p>
        <h1 className="mt-2 font-display text-4xl">Profil & Keamanan</h1>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="border border-ink/10 bg-white p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Data Pribadi</h2>
          <div className="mt-5"><ProfileForm name={user.name} phone={user.phone} avatar={user.avatar} /></div>
        </section>
        <section className="border border-ink/10 bg-white p-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Ubah Password</h2>
          <div className="mt-5"><PasswordForm /></div>
        </section>
      </div>
      <section className="mt-6 border border-ink/10 bg-white p-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Informasi Akun</h2>
        <dl className="mt-4 divide-y divide-ink/10 text-sm">
          <div className="flex justify-between py-2.5"><dt className="text-muted">Email</dt><dd>{user.email}</dd></div>
          <div className="flex justify-between py-2.5"><dt className="text-muted">Status</dt><dd>{user.status === "active" ? "Aktif" : user.status}</dd></div>
          <div className="flex justify-between py-2.5"><dt className="text-muted">Role</dt><dd>{user.roleLabel}</dd></div>
        </dl>
      </section>
    </div>
  );
}
