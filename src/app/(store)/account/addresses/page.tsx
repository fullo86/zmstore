import type { Metadata } from "next";
import { requireCustomer } from "@/lib/auth";
import { listUserAddresses } from "@/services/customer.service";
import { AddressManager } from "@/components/store/address-manager";

export const metadata: Metadata = { title: "Alamat" };

export default async function AddressesPage() {
  const user = await requireCustomer();
  const addresses = await listUserAddresses(user.id);
  return (
    <div>
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Pengiriman</p>
        <h1 className="mt-2 font-display text-4xl">Alamat Saya</h1>
        <p className="mt-2 text-sm text-muted">Simpan alamat untuk checkout lebih cepat.</p>
      </div>
      <div className="mt-6">
        <AddressManager addresses={addresses.map((address) => ({
          id: address.id,
          label: address.label,
          recipient_name: address.recipient_name,
          phone: address.phone,
          province_name: address.province_name,
          city_name: address.city_name,
          district_id: address.district_id,
          district_name: address.district_name,
          postal_code: address.postal_code,
          address: address.address,
          is_default: address.is_default,
        }))} />
      </div>
    </div>
  );
}
