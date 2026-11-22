import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Op } from "sequelize";
import { User, Role } from "@/models";
import { requireAdmin } from "@/lib/auth";
import { toggleStaffStatusAction, deleteStaffAction } from "@/actions/admin/system";
import { PageHeader, TableShell } from "@/components/admin/admin-ui";
import { StaffForm } from "@/components/admin/system-forms";
import { AdminActionButton } from "@/components/admin/action-button";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Staf & Akses" };
export const dynamic = "force-dynamic";

export default async function AdminStaffPage() {
  const current = await requireAdmin("staff.manage");
  const staff = await User.findAll({
    where: { role_id: { [Op.ne]: 4 } },
    include: [{ model: Role, as: "role", attributes: ["id", "name", "label"] }],
    order: [["created_at", "ASC"]],
  });
  const roles = await Role.findAll({ where: { name: { [Op.ne]: "CUSTOMER" } }, order: [["name", "ASC"]], attributes: ["id", "name", "label"], raw: true });

  return (
    <div>
      <PageHeader title="Staf & Akses" description={`${staff.length} akun staf. Role menentukan izin akses ke modul admin.`} />

      <details className="mb-4 border border-ink/10 bg-white">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-xs font-semibold uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
          <Plus className="size-4" /> Tambah Staf
        </summary>
        <div className="border-t border-ink/10 p-5"><StaffForm roles={roles} /></div>
      </details>

      <TableShell>
        <thead className="border-b border-ink/10 bg-sand/40 text-[0.6rem] uppercase tracking-[0.1em] text-muted">
          <tr>
            <th className="px-4 py-3 font-semibold">Nama</th>
            <th className="px-4 py-3 font-semibold">Email</th>
            <th className="px-4 py-3 font-semibold">Role</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold">Dibuat</th>
            <th className="px-4 py-3 text-right font-semibold">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/5">
          {staff.map((member) => (
            <tr key={member.id} className="align-top hover:bg-sand/20">
              <td className="px-4 py-3">
                <p className="text-xs font-semibold">{member.name}</p>
                <p className="text-[0.6rem] text-muted">{member.phone ?? "-"}</p>
                {member.id === current.id && <span className="text-[0.55rem] uppercase tracking-widest text-gold-dark">Akun Anda</span>}
              </td>
              <td className="px-4 py-3 text-xs text-muted">{member.email}</td>
              <td className="px-4 py-3"><Badge variant={member.role?.name === "SUPER_ADMIN" ? "gold" : member.role?.name === "ADMIN" ? "info" : "default"}>{member.role?.label ?? member.role?.name ?? "-"}</Badge></td>
              <td className="px-4 py-3"><Badge variant={member.status === "active" ? "success" : member.status === "banned" ? "danger" : "default"}>{member.status === "active" ? "Aktif" : member.status}</Badge></td>
              <td className="px-4 py-3 text-[0.62rem] text-muted">{formatDate(member.created_at)}</td>
              <td className="px-4 py-3">
                <div className="flex flex-wrap justify-end gap-1.5">
                  <details className="relative">
                    <summary className="flex h-8 cursor-pointer list-none items-center border border-ink/15 px-2.5 text-[0.6rem] uppercase tracking-[0.1em] hover:border-ink [&::-webkit-details-marker]:hidden">Edit</summary>
                    <div className="absolute right-0 z-20 mt-2 w-80 border border-ink/10 bg-cream p-4 shadow-xl">
                      <StaffForm
                        roles={roles}
                        staff={{
                          id: member.id,
                          name: member.name,
                          email: member.email,
                          phone: member.phone,
                          role_id: member.role_id,
                          status: member.status,
                        }}
                      />
                    </div>
                  </details>
                  {member.id !== current.id && (
                    <>
                      <AdminActionButton action={toggleStaffStatusAction.bind(null, member.id)} label={member.status === "active" ? "Nonaktifkan" : "Aktifkan"} variant="soft" size="sm" className="h-8 px-2.5 text-[0.6rem]" />
                      <AdminActionButton
                        action={deleteStaffAction.bind(null, member.id)}
                        label="Hapus"
                        variant="danger"
                        size="sm"
                        className="h-8 px-2.5 text-[0.6rem]"
                        confirmMessage={`Nonaktifkan akun staf ${member.email}? Riwayat aktivitas tetap tersimpan.`}
                      />
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
          {!staff.length && <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-muted">Belum ada staf.</td></tr>}
        </tbody>
      </TableShell>

      <div className="mt-5 border border-ink/10 bg-white p-5 text-xs leading-relaxed text-muted">
        <p className="font-semibold uppercase tracking-[0.12em] text-ink">Matriks izin role</p>
        <ul className="mt-2 space-y-1">
          <li><strong className="text-ink">SUPER_ADMIN</strong> — akses penuh termasuk pengaturan dan staf.</li>
          <li><strong className="text-ink">ADMIN</strong> — mengelola katalog, pesanan, pemasaran, laporan, pengaturan.</li>
          <li><strong className="text-ink">STAFF</strong> — melihat pesanan/produk, memperbarui status pesanan, inventori, ulasan, dan pengiriman.</li>
        </ul>
      </div>
    </div>
  );
}
