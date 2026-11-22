import "server-only";

import { v2 as cloudinary } from "cloudinary";
import { env, cloudinaryConfigured } from "@/lib/env";

if (cloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Format gambar harus JPG, PNG, WEBP, atau AVIF.";
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return "Ukuran gambar maksimal 5 MB.";
  }
  if (file.size === 0) return "File gambar kosong.";
  return null;
}

export function isCloudinaryReady(): boolean {
  return cloudinaryConfigured;
}

export async function uploadImage(buffer: Buffer, folder = "zmstore/products"): Promise<string> {
  if (!cloudinaryConfigured) {
    throw new Error("Cloudinary belum dikonfigurasi. Isi CLOUDINARY_* di environment atau gunakan URL gambar.");
  }

  return new Promise<string>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [{ width: 1600, height: 1600, crop: "limit", quality: "auto", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error || !result) return reject(error ?? new Error("Upload gagal"));
        resolve(result.secure_url);
      },
    );
    stream.end(buffer);
  });
}
