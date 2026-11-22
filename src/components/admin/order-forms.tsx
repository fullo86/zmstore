"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { updateOrderStatusAction, saveShipmentAction, refundAction } from "@/actions/admin/orders";
import { adjustStockAction } from "@/actions/admin/inventory";
import { initialActionState } from "@/actions/types";
import { SubmitButton } from "@/components/ui/submit-button";
import { FormAlert, FieldError } from "@/components/ui/form-alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ORDER_STATUS_LABELS, SHIPMENT_STATUS_LABELS } from "@/lib/utils";

export function OrderStatusForm({ orderId, options }: { orderId: number; options: string[] }) {
  const router = useRouter();
  const [state, action] = useActionState(updateOrderStatusAction, initialActionState);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="order_id" value={orderId} />
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div>
        <Label>Status baru</Label>
        <Select name="status" className="mt-1.5" defaultValue={options[0] ?? ""} required>
          {options.length === 0 && <option value="">Tidak ada transisi tersedia</option>}
          {options.map((status) => <option key={status} value={status}>{ORDER_STATUS_LABELS[status] ?? status}</option>)}
        </Select>
        <FieldError message={state?.errors?.status} />
      </div>
      <div>
        <Label>Nomor resi (jika dikirim)</Label>
        <Input name="tracking_number" className="mt-1.5" placeholder="JNE1234567890" />
      </div>
      <div>
        <Label>Catatan status</Label>
        <Textarea name="note" className="mt-1.5" rows={2} maxLength={255} placeholder="Opsional, terlihat di riwayat pesanan." />
      </div>
      <SubmitButton size="sm" disabled={options.length === 0} pendingText="Memperbarui…">Perbarui Status</SubmitButton>
    </form>
  );
}

export function ShipmentForm({
  shipment,
}: {
  shipment: { id: number; courier: string; service: string | null; tracking_number: string | null; status: string };
}) {
  const router = useRouter();
  const [state, action] = useActionState(saveShipmentAction, initialActionState);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="shipment_id" value={shipment.id} />
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label>Kurir</Label>
          <Select name="courier" defaultValue={shipment.courier} className="mt-1.5">
            {["jne", "jnt", "sicepat", "anteraja", "pos", "tiki", "ninja", "lion"].map((code) => (
              <option key={code} value={code}>{code.toUpperCase()}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label>Status pengiriman</Label>
          <Select name="status" defaultValue={shipment.status} className="mt-1.5">
            {Object.entries(SHIPMENT_STATUS_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label>Nomor resi</Label>
          <Input name="tracking_number" defaultValue={shipment.tracking_number ?? ""} className="mt-1.5" />
        </div>
      </div>
      <SubmitButton size="sm" pendingText="Menyimpan…">Simpan Pengiriman</SubmitButton>
    </form>
  );
}

export function StockAdjustForm({
  productId,
  variants,
}: {
  productId: number;
  variants: { id: number; label: string; stock: number }[];
}) {
  const router = useRouter();
  const [state, action] = useActionState(adjustStockAction, initialActionState);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="product_id" value={productId} />
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div className="grid gap-3 sm:grid-cols-2">
        {variants.length > 0 && (
          <div className="sm:col-span-2">
            <Label>Varian</Label>
            <Select name="variant_id" className="mt-1.5" defaultValue="">
              <option value="">Stok produk utama</option>
              {variants.map((variant) => (
                <option key={variant.id} value={variant.id}>{variant.label} (stok {variant.stock})</option>
              ))}
            </Select>
          </div>
        )}
        <div>
          <Label>Tipe</Label>
          <Select name="type" className="mt-1.5" defaultValue="in">
            <option value="in">Stok masuk (+)</option>
            <option value="out">Stok keluar (−)</option>
            <option value="adjustment">Set stok akhir</option>
          </Select>
        </div>
        <div>
          <Label>Jumlah</Label>
          <Input name="quantity" type="number" min={1} defaultValue={1} required className="mt-1.5" />
          <FieldError message={state?.errors?.quantity} />
        </div>
        <div className="sm:col-span-2">
          <Label>Catatan</Label>
          <Input name="note" className="mt-1.5" maxLength={255} placeholder="Restock supplier / koreksi opname" />
        </div>
      </div>
      <SubmitButton size="sm" pendingText="Memproses…">Sesuaikan Stok</SubmitButton>
    </form>
  );
}

export function RefundForm({ paymentId, maxAmount }: { paymentId: number; maxAmount: number }) {
  const router = useRouter();
  const [state, action] = useActionState(refundAction, initialActionState);

  useEffect(() => {
    if (state?.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="payment_id" value={paymentId} />
      <FormAlert message={state?.message} variant={state?.ok ? "success" : "error"} />
      <div>
        <Label>Nominal refund (Rp)</Label>
        <Input name="amount" type="number" min={1} max={maxAmount} defaultValue={maxAmount} required className="mt-1.5" />
      </div>
      <div>
        <Label>Alasan refund</Label>
        <Textarea name="reason" required rows={2} maxLength={255} className="mt-1.5" placeholder="Contoh: pesanan dibatalkan oleh pelanggan." />
        <FieldError message={state?.errors?.reason} />
      </div>
      <SubmitButton size="sm" variant="danger" pendingText="Mengajukan…">Ajukan Refund</SubmitButton>
    </form>
  );
}
