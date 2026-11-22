import type { Metadata } from "next";
import Link from "next/link";
import { getStoreSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Kebijakan Privasi",
  description: "Kebijakan privasi ZMSTORE mengenai pengumpulan dan penggunaan data pribadi.",
};

export default async function PrivacyPage() {
  const settings = await getStoreSettings();

  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Legal</p>
        <h1 className="mt-2 font-display text-4xl">Kebijakan Privasi</h1>
        <p className="mt-2 text-sm text-muted">Terakhir diperbarui: November 2026</p>
      </div>

      <div className="mt-8 max-w-3xl space-y-8 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="font-display text-2xl text-ink">1. Data yang Kami Kumpulkan</h2>
          <p className="mt-3">
            Kami mengumpulkan data yang kamu berikan saat mendaftar, berbelanja, atau menghubungi
            kami, termasuk nama, alamat email, nomor telepon, alamat pengiriman, riwayat pesanan,
            dan preferensi produk. Data pembayaran diproses oleh penyedia pembayaran dan tidak
            disimpan secara lengkap di server kami.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">2. Penggunaan Data</h2>
          <ul className="mt-3 space-y-2">
            <li>• Memproses pesanan, pembayaran, dan pengiriman.</li>
            <li>• Memberikan layanan akun, riwayat pesanan, dan dukungan pelanggan.</li>
            <li>• Mengirim informasi pesanan dan, dengan persetujuanmu, penawaran promosi.</li>
            <li>• Meningkatkan keamanan, mencegah penipuan, dan memenuhi kewajiban hukum.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">3. Pembagian Data</h2>
          <p className="mt-3">
            Data hanya dibagikan kepada pihak yang diperlukan untuk menjalankan layanan, seperti
            penyedia pembayaran (Midtrans), jasa pengiriman (RajaOngkir dan kurir), serta penyedia
            infrastruktur. Kami tidak menjual data pribadimu kepada pihak ketiga.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">4. Cookie</h2>
          <p className="mt-3">
            Kami menggunakan cookie untuk menjaga sesi login, menyimpan keranjang belanja, dan
            mengingat preferensi. Cookie sesi bersifat HttpOnly dan tidak digunakan untuk melacak
            aktivitas di situs lain.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">5. Keamanan</h2>
          <p className="mt-3">
            Kata sandi disimpan dalam bentuk hash. Akses ke data dibatasi berdasarkan peran dan
            dijalankan melalui koneksi terenkripsi. Meskipun demikian, tidak ada sistem yang
            sepenuhnya bebas risiko.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">6. Hak Kamu</h2>
          <p className="mt-3">
            Kamu dapat memperbarui data profil dan alamat melalui halaman akun, serta meminta
            penghapusan akun dengan menghubungi kami. Permintaan akan diproses sesuai ketentuan
            yang berlaku.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl text-ink">7. Hubungi Kami</h2>
          <p className="mt-3">
            Pertanyaan tentang privasi dapat disampaikan ke{" "}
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
