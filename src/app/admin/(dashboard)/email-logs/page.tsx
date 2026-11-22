import type { Metadata } from "next";
import Link from "next/link";
import { Op } from "sequelize";
import { Mail } from "lucide-react";
import { EmailLog, User } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { PageHeader, AdminEmpty, TableShell, AdminPagination } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { buttonVariants } from "@/components/ui/button";
import { ResendEmailButton } from "@/components/admin/email-log-resend";
import { cn, formatDateTime } from "@/lib/utils";
import { EMAIL_TEMPLATE_LABELS } from "@/lib/email/types";
import type { EmailLogStatus } from "@/models/EmailLog";

export const metadata: Metadata = { title: "Log Email" };
export const dynamic = "force-dynamic";

const PER_PAGE = 50;
const STATUSES: EmailLogStatus[] = ["SENT", "FAILED", "SKIPPED"];

const STATUS_VARIANT: Record<EmailLogStatus, "success" | "danger" | "warning"> = {
  SENT: "success",
  FAILED: "danger",
  SKIPPED: "warning",
};

export default async function AdminEmailLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; template?: string; q?: string; page?: string }>;
}) {
  await requireAdmin("email_logs.view");
  const { status, template, q, page: pageRaw } = await searchParams;
  const page = Math.max(1, Number(pageRaw) || 1);

  const and: Record<string, unknown>[] = [];
  if (status && STATUSES.includes(status as EmailLogStatus)) and.push({ status });
  if (template && template in EMAIL_TEMPLATE_LABELS) and.push({ template });
  if (q) {
    and.push({
      [Op.or]: [
        { to_email: { [Op.like]: `%${q}%` } },
        { subject: { [Op.like]: `%${q}%` } },
      ],
    });
  }

  const { rows, count } = await EmailLog.findAndCountAll({
    where: and.length ? { [Op.and]: and } : {},
    include: [{ model: User, as: "user", attributes: ["id", "name", "email"] }],
    order: [["created_at", "DESC"]],
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE,
    distinct: true,
  });

  return (
    <div>
      <PageHeader
        title="Log Email"
        description="Riwayat pengiriman email transaksional. Read-only; email pesanan yang gagal dapat dikirim ulang."
      />

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2">
        <Input name="q" defaultValue={q} placeholder="Cari penerima atau subjek…" className="max-w-xs" />
        <Select name="status" defaultValue={status ?? ""} className="w-auto min-w-[9rem]">
          <option value="">Semua status</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>{value}</option>
          ))}
        </Select>
        <Select name="template" defaultValue={template ?? ""} className="w-auto min-w-[13rem]">
          <option value="">Semua template</option>
          {Object.entries(EMAIL_TEMPLATE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </Select>
        <button type="submit" className={cn(buttonVariants({ variant: "soft", size: "sm" }))}>Filter</button>
        {(status || template || q) && (
          <Link href="/admin/email-logs" className="text-xs text-muted underline">Reset</Link>
        )}
      </form>

      {rows.length ? (
        <>
          <TableShell>
            <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 font-semibold">Penerima</th>
                <th className="px-4 py-3 font-semibold">Template</th>
                <th className="px-4 py-3 font-semibold">Subjek</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Pesanan</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {rows.map((log) => (
                <tr key={log.id} className="align-top hover:bg-sand/20">
                  <td className="px-4 py-2.5 text-[0.62rem] text-muted">{formatDateTime(log.created_at)}</td>
                  <td className="px-4 py-2.5">
                    <p className="text-xs">{log.to_email}</p>
                    {log.user && <p className="text-[0.58rem] text-muted">{log.user.name}</p>}
                  </td>
                  <td className="px-4 py-2.5">
                    <Badge variant="outline">{EMAIL_TEMPLATE_LABELS[log.template as keyof typeof EMAIL_TEMPLATE_LABELS] ?? log.template}</Badge>
                    {log.error && <p className="mt-1 max-w-[18rem] break-words text-[0.58rem] text-danger">{log.error}</p>}
                  </td>
                  <td className="px-4 py-2.5 text-[0.68rem] text-muted">{log.subject}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant={STATUS_VARIANT[log.status]}>{log.status}</Badge>
                  </td>
                  <td className="px-4 py-2.5 text-[0.62rem]">
                    {log.order_id ? (
                      <Link href={`/admin/orders/${log.order_id}`} className="font-mono underline hover:text-gold-dark">
                        #{log.order_id}
                      </Link>
                    ) : (
                      <span className="text-muted">-</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5">
                    {log.status === "FAILED" && log.order_id ? (
                      <ResendEmailButton id={log.id} />
                    ) : (
                      <span className="text-[0.6rem] text-muted">-</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <AdminPagination
            page={page}
            totalPages={Math.ceil(count / PER_PAGE)}
            basePath="/admin/email-logs"
            params={{ status, template, q }}
          />
        </>
      ) : (
        <AdminEmpty title="Belum ada log email" description="Email transaksional yang dikirim sistem akan tercatat di sini." />
      )}

      <p className="mt-4 flex items-center gap-2 text-[0.65rem] text-muted">
        <Mail className="size-3.5" /> Total {count} email. Mode `EMAIL_DEV_MODE=log` mencatat email sebagai SKIPPED.
      </p>
    </div>
  );
}
