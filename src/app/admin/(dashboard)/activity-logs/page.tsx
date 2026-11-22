import type { Metadata } from "next";
import Link from "next/link";
import { Op } from "sequelize";
import { ScrollText } from "lucide-react";
import { ActivityLog, User } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { PageHeader, AdminEmpty, TableShell, AdminPagination } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatDateTime } from "@/lib/utils";

export const metadata: Metadata = { title: "Log Aktivitas" };
export const dynamic = "force-dynamic";

const PER_PAGE = 50;

export default async function AdminActivityLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin();
  const { q, page: pageRaw } = await searchParams;
  const page = Math.max(1, Number(pageRaw) || 1);

  const where = q
    ? {
        [Op.or]: [
          { action: { [Op.like]: `%${q}%` } },
          { description: { [Op.like]: `%${q}%` } },
        ],
      }
    : undefined;

  const { rows, count } = await ActivityLog.findAndCountAll({
    where,
    include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
    order: [["created_at", "DESC"]],
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE,
    distinct: true,
  });

  return (
    <div>
      <PageHeader title="Log Aktivitas" description="Jejak audit tindakan admin dan sistem. Log tidak dapat diubah dari panel." />

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <Input name="q" defaultValue={q} placeholder="Cari aksi atau deskripsi…" className="max-w-sm" />
        <button type="submit" className={cn(buttonVariants({ variant: "soft", size: "sm" }))}>Cari</button>
        {q && <Link href="/admin/activity-logs" className="text-xs text-muted underline">Reset</Link>}
      </form>

      {rows.length ? (
        <>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 font-semibold">Aktor</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
                <th className="px-4 py-3 font-semibold">Deskripsi</th>
                <th className="px-4 py-3 font-semibold">Subjek</th>
                <th className="px-4 py-3 font-semibold">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((log) => (
                <tr key={log.id} className="hover:bg-sand/20">
                  <td className="px-4 py-2.5 text-[0.62rem] text-muted">{formatDateTime(log.created_at)}</td>
                  <td className="px-4 py-2.5">
                    <p className="text-xs">{log.user?.name ?? "Sistem"}</p>
                    <p className="text-[0.58rem] text-muted">{log.user?.email ?? "-"}</p>
                  </td>
                  <td className="px-4 py-2.5"><Badge variant="outline">{log.action}</Badge></td>
                  <td className="px-4 py-2.5 text-[0.68rem] text-muted">{log.description ?? "-"}</td>
                  <td className="px-4 py-2.5 text-[0.62rem] text-muted">{log.subject_type ? `${log.subject_type}#${log.subject_id ?? "-"}` : "-"}</td>
                  <td className="px-4 py-2.5 font-mono text-[0.58rem] text-muted">{log.ip ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <AdminPagination page={page} totalPages={Math.ceil(count / PER_PAGE)} basePath="/admin/activity-logs" params={{ q }} />
        </>
      ) : (
        <AdminEmpty title="Belum ada log" description="Aktivitas admin akan tercatat otomatis di sini." />
      )}

      <p className="mt-4 flex items-center gap-2 text-[0.65rem] text-muted"><ScrollText className="size-3.5" /> Total {count} entri log.</p>
    </div>
  );
}
