import type { Metadata } from "next";
import Link from "next/link";
import { getStoreSettings } from "@/lib/settings";
import { formatRupiah } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pengiriman & Retur",
  description: "Informasi pengiriman, biaya, dan kebijakan retur ZMSTORE.",
};

const steps = [
  {
    title: "Pesanan diproses",
    body: "Pesanan yang sudah dibayar diproses dalam 1×24 jam pada hari kerja. Kamu akan menerima nomor resi setelah paket diserahkan ke kurir.",
  },
  {
    title: "Pengiriman",
    body: "Kami mengirim ke seluruh Indonesia melalui JNE, J&T, SiCepat, AnterAja, dan kurir lain yang tersedia saat checkout.",
  },
  {
    title: "Penerimaan",
    body: "Periksa kondisi paket saat diterima. Jika segel rusak atau produk tidak sesuai, hubungi kami dalam 2×24 jam.",
  },
];

export default async function ShippingPage() {
  const settings = await getStoreSettings();
  const freeShipping = Number(settings.free_shipping_min || 0);

  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Bantuan</p>
        <h1 className="mt-2 font-display text-4xl">Pengiriman &amp; Retur</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Kami berkomitmen mengirim pesanan dengan aman dan cepat ke seluruh Indonesia.
        </p>
      </div>

      <div className="mt-8 max-w-3xl space-y-8">
        <section>
          <h2 className="font-display text-2xl">Ongkos Kirim</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Ongkos kirim dihitung otomatis berdasarkan berat paket dan alamat tujuan melalui
            RajaOngkir. Kamu dapat melihat pilihan kurir dan tarifnya pada halaman checkout.
          </p>
          {freeShipping > 0 && (
            <p className="mt-3 border border-gold/30 bg-gold/5 p-4 text-sm">
              Gratis ongkir untuk pesanan minimal {formatRupiah(freeShipping)} sebelum diskon.
            </p>
          )}
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Pengambilan di butik (store pickup) tersedia tanpa biaya pengiriman.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl">Alur Pengiriman</h2>
          <div className="mt-4 space-y-4">
            {steps.map((step, index) => (
              <div key={step.title} className="flex gap-4 border border-ink/10 bg-white p-5">
                <span className="flex size-8 shrink-0 items-center justify-center border border-gold/40 font-display text-lg text-gold-dark">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-sm font-semibold">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl">Retur &amp; Penukaran</h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
            <li>• Pengajuan retur maksimal 7 hari setelah paket diterima.</li>
            <li>• Produk harus belum dipakai, masih berlabel, dan disertai bukti pembelian.</li>
            <li>• Produk sale, aksesori intim, dan item custom tidak dapat diretur kecuali cacat produksi.</li>
            <li>• Biaya pengiriman retur ditanggung pembeli, kecuali kesalahan pengiriman atau produk cacat.</li>
            <li>• Pengembalian dana diproses ke metode pembayaran awal setelah produk diperiksa.</li>
          </ul>
        </section>

        <section className="border border-ink/10 bg-sand/40 p-6">
          <h2 className="font-display text-2xl">Butuh bantuan?</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Sertakan nomor pesanan saat menghubungi kami agar proses lebih cepat.
            Lihat <Link href="/contact" className="text-gold-dark underline underline-offset-2">halaman kontak</Link>{" "}
            atau lacak pesanan di{" "}
            <Link href="/account/orders" className="text-gold-dark underline underline-offset-2">akun kamu</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
