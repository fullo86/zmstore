import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { listCustomers } from "@/services/customer.service";
import { toggleCustomerStatusAction } from "@/actions/admin/system";
import { PageHeader, AdminEmpty, AdminPagination, TableShell } from "@/components/admin/admin-ui";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn, formatDate, formatRupiah } from "@/lib/utils";

export const metadata: Metadata = { title: "Pelanggan" };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin("customers.view");
  const { q, page: pageRaw } = await searchParams;
  const page = Math.max(1, Number(pageRaw) || 1);

  const result = await listCustomers({ search: q, page, perPage: 20 });

  return (
    <div>
      <PageHeader title="Pelanggan" description={`${result.count} pelanggan terdaftar.`} />

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-48">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input name="q" defaultValue={q} placeholder="Cari nama, email, atau telepon…" className="pl-9" />
        </div>
        <button type="submit" className={cn(buttonVariants({ variant: "soft", size: "sm" }))}>Cari</button>
        {q && <Link href="/admin/customers" className="text-xs text-muted underline">Reset</Link>}
      </form>

      {result.rows.length ? (
        <>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Pelanggan</th>
                <th className="px-4 py-3 font-semibold">Kontak</th>
                <th className="px-4 py-3 font-semibold">Pesanan</th>
                <th className="px-4 py-3 font-semibold">Total Belanja</th>
                <th className="px-4 py-3 font-semibold">Bergabung</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {result.rows.map(({ user, orders, spending }) => (
                <tr key={user.id} className="hover:bg-sand/20">
                  <td className="px-4 py-3">
                    <Link href={`/admin/customers/${user.id}`} className="text-xs font-semibold hover:text-gold-dark">{user.name}</Link>
                    <p className="text-[0.6rem] text-muted">{user.email}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{user.phone ?? "-"}</td>
                  <td className="px-4 py-3 text-xs">{orders}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{formatRupiah(spending)}</td>
                  <td className="px-4 py-3 text-[0.62rem] text-muted">{formatDate(user.created_at)}</td>
                  <td className="px-4 py-3"><Badge variant={user.status === "active" ? "success" : user.status === "banned" ? "danger" : "default"}>{user.status === "active" ? "Aktif" : user.status === "banned" ? "Diblokir" : "Nonaktif"}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      <Link href={`/admin/customers/${user.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-8 px-2.5 text-[0.6rem]")}>Detail</Link>
                      <AdminActionButton
                        action={toggleCustomerStatusAction.bind(null, user.id)}
                        label={user.status === "banned" ? "Aktifkan" : "Blokir"}
                        variant={user.status === "banned" ? "soft" : "danger"}
                        size="sm"
                        className="h-8 px-2.5 text-[0.6rem]"
                        confirmMessage={user.status === "banned" ? `Aktifkan kembali ${user.name}?` : `Blokir ${user.name}? Pelanggan tidak dapat masuk sampai diaktifkan kembali.`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <AdminPagination page={page} totalPages={result.totalPages} basePath="/admin/customers" params={{ q }} />
        </>
      ) : (
        <AdminEmpty title="Tidak ada pelanggan" description="Pelanggan yang mendaftar akan muncul di sini." />
      )}
    </div>
  );
}
