import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  serverExternalPackages: ["sequelize", "mysql2", "bcryptjs"],
  experimental: {
    serverActions: {
      // Allows product uploads: 10 images × 5 MB plus multipart overhead.
      bodySizeLimit: "55mb",
    },
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "placehold.co" },
      { protocol: "https", hostname: "ui-avatars.com" },
      { protocol: "https", hostname: "api.midtrans.com" },
      { protocol: "https", hostname: "api.sandbox.midtrans.com" },
    ],
  },
  poweredByHeader: false,
  compress: true,
};

export default nextConfig;
