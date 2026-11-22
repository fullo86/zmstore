import type { Metadata } from "next";
import Link from "next/link";
import { getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description: "Syarat dan ketentuan penggunaan situs dan layanan ZMSTORE.",
};

export default async function TermsPage() {
  const settings = await getStoreSettings();

  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Legal</p>
        <h1 className="mt-2 font-display text-4xl">Syarat &amp; Ketentuan</h1>
        <p className="mt-2 text-sm text-muted">Terakhir diperbarui: November 2026</p>
      </div>

      <div className="mt-8 max-w-3xl space-y-8 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-display text-2xl text-ink">1. Penerimaan Ketentuan</h2>
          <p className="mt-3">
            Dengan mengakses dan berbelanja di {settings.store_name}, kamu menyetujui syarat dan
            ketentuan ini. Jika tidak setuju, mohon tidak menggunakan layanan kami.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">2. Akun</h2>
          <p className="mt-3">
            Kamu bertanggung jawab menjaga kerahasiaan kata sandi dan seluruh aktivitas pada akunmu.
            Berikan informasi yang akurat dan perbarui jika terjadi perubahan.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">3. Harga &amp; Ketersediaan</h2>
          <p className="mt-3">
            Harga ditampilkan dalam Rupiah (IDR) dan dapat berubah tanpa pemberitahuan. Stok
            terbatas dan dapat habis. Jika produk tidak tersedia setelah pembayaran, kami akan
            menghubungi kamu untuk penggantian atau pengembalian dana.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">4. Pesanan &amp; Pembayaran</h2>
          <p className="mt-3">
            Pesanan dianggap sah setelah pembayaran diterima. Total akhir dihitung ulang di server,
            termasuk diskon, ongkos kirim, dan pajak yang berlaku. Pembayaran diproses melalui
            Midtrans; kami tidak menyimpan data kartu secara lengkap.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">5. Pengiriman</h2>
          <p className="mt-3">
            Waktu pengiriman merupakan perkiraan dan dapat berubah karena faktor di luar kendali
            kami. Risiko kerusakan selama pengiriman ditangani melalui prosedur klaim kurir dan
            dukungan pelanggan.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">6. Retur &amp; Pengembalian Dana</h2>
          <p className="mt-3">
            Retur mengikuti kebijakan yang tercantum pada halaman{" "}
            <Link href="/shipping" className="text-gold-dark underline underline-offset-2">
              Pengiriman &amp; Retur
            </Link>
            . Pengembalian dana diproses ke metode pembayaran awal setelah produk diperiksa.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">7. Kekayaan Intelektual</h2>
          <p className="mt-3">
            Seluruh konten, merek, gambar, dan materi di situs ini dilindungi hukum dan tidak boleh
            digunakan tanpa izin tertulis.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">8. Batasan Tanggung Jawab</h2>
          <p className="mt-3">
            Kami tidak bertanggung jawab atas kerugian tidak langsung yang timbul dari penggunaan
            situs, sejauh diizinkan oleh hukum yang berlaku.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">9. Kontak</h2>
          <p className="mt-3">
            Pertanyaan mengenai ketentuan ini dapat dikirim ke{" "}
            <a href={`mailto:${settings.store_email}`} className="text-gold-dark underline underline-offset-2">
              {settings.store_email}
            </a>{" "}
            atau melalui{" "}
            <Link href="/contact" className="text-gold-dark underline underline-offset-2">
              halaman kontak
            </Link>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
