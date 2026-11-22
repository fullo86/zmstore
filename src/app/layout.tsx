import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ZMSTORE — Modern Fashion, Timeless Elegance",
    template: "%s | ZMSTORE",
  },
  description:
    "Koleksi fashion modern untuk wanita & pria. Material pilihan, desain abadi, pengiriman ke seluruh Indonesia.",
  keywords: ["fashion", "pakaian", "tas", "sepatu", "aksesori", "ZMSTORE", "Indonesia"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-ink">
        {children}
        <Toaster position="top-center" toastOptions={{ className: "font-sans" }} />
      </body>
    </html>
  );
}
