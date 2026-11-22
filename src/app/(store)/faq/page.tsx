import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Pertanyaan yang sering diajukan seputar belanja di ZMSTORE.",
};

const faqs = [
  {
    q: "Bagaimana cara memesan produk?",
    a: "Pilih produk dan varian yang diinginkan, tambahkan ke keranjang, lalu lanjutkan ke checkout. Isi alamat pengiriman, pilih kurir dan metode pembayaran, kemudian selesaikan pembayaran sesuai instruksi.",
  },
  {
    q: "Metode pembayaran apa saja yang tersedia?",
    a: "Kami menerima transfer bank (Virtual Account), QRIS, GoPay, ShopeePay, gerai ritel (Indomaret/Alfamart), dan kartu kredit/debit. Semua pembayaran diproses secara aman melalui Midtrans.",
  },
  {
    q: "Apakah bisa checkout tanpa membuat akun?",
    a: "Bisa. Kamu dapat menyelesaikan pesanan sebagai tamu. Simpan tautan status pesanan yang diberikan setelah checkout untuk memantau pembayaran dan pengiriman.",
  },
  {
    q: "Berapa lama pesanan diproses?",
    a: "Pesanan yang sudah dibayar diproses dalam 1×24 jam pada hari kerja. Waktu pengiriman bergantung pada kurir dan tujuan.",
  },
  {
    q: "Bagaimana cara melacak pesanan?",
    a: "Masuk ke akun dan buka menu Pesanan, atau gunakan tautan status pesanan yang kamu terima setelah checkout. Nomor resi akan tampil setelah paket dikirim.",
  },
  {
    q: "Apakah produk bisa ditukar atau diretur?",
    a: "Bisa, dalam 7 hari setelah paket diterima dengan syarat produk belum dipakai, masih berlabel, dan disertai bukti pembelian. Lihat halaman Pengiriman & Retur untuk detailnya.",
  },
  {
    q: "Bagaimana jika pembayaran saya gagal atau kedaluwarsa?",
    a: "Pesanan dengan pembayaran gagal atau kedaluwarsa dapat dibatalkan dan stok dikembalikan. Kamu dapat membuat pesanan baru atau menghubungi kami untuk bantuan.",
  },
  {
    q: "Apakah stok selalu tersedia?",
    a: "Stok diperbarui secara real-time. Jika stok habis saat checkout, sistem akan memberi tahu dan pesanan tidak akan diproses agar tidak terjadi kelebihan jual.",
  },
];

export default function FaqPage() {
  return (
    <div className="container-page py-12">
      <div className="border-b border-ink/10 pb-6">
        <p className="label-overline text-gold-dark">Bantuan</p>
        <h1 className="mt-2 font-display text-4xl">Pertanyaan Umum</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
          Temukan jawaban cepat untuk pertanyaan yang paling sering diajukan.
        </p>
      </div>

      <div className="mt-8 max-w-3xl divide-y divide-ink/10 border-y border-ink/10">
        {faqs.map((item) => (
          <details key={item.q} className="group py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold marker:hidden">
              {item.q}
              <span className="text-lg text-gold-dark transition-transform group-open:rotate-45">+</span>
            </summary>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{item.a}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 border border-ink/10 bg-sand/40 p-6">
        <h2 className="font-display text-2xl">Masih ada pertanyaan?</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Hubungi tim kami melalui{" "}
          <Link href="/contact" className="text-gold-dark underline underline-offset-2">
            halaman kontak
          </Link>
          . Kami siap membantu pada hari kerja.
        </p>
      </div>
    </div>
  );
}
