import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  MAX_IMAGE_SIZE,
  isAllowedImageExtension,
  isSafeLocalUploadPath,
  isUploadFolder,
  type UploadFolder,
} from "@/lib/image-path";

export { MAX_IMAGE_SIZE, MAX_PRODUCT_IMAGES, UPLOAD_FOLDERS, isSafeImageSource } from "@/lib/image-path";

type DetectedImageType = "jpeg" | "png" | "webp" | "avif";

const EXTENSION_BY_TYPE: Record<DetectedImageType, string> = {
  jpeg: "jpg",
  png: "png",
  webp: "webp",
  avif: "avif",
};

const FORMAT_ERROR = "Format harus JPG, PNG, WebP, atau AVIF";

export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageUploadError";
  }
}

export interface ExistingImageEntry {
  kind: "existing";
  value: string;
}

export interface FileImageEntry {
  kind: "file";
  file: File;
}

export type ImageFormEntry = ExistingImageEntry | FileImageEntry;

function ascii(bytes: Uint8Array, start: number, end: number): string {
  return String.fromCharCode(...bytes.subarray(start, end));
}

function detectImageType(bytes: Uint8Array): DetectedImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return "png";
  }

  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") {
    return "webp";
  }

  if (bytes.length >= 12 && ascii(bytes, 4, 8) === "ftyp") {
    const majorBrand = ascii(bytes, 8, 12);
    if (majorBrand === "avif" || majorBrand === "avis") return "avif";
    // AVIF can also use a generic major brand with an `avif` compatible brand.
    for (let offset = 16; offset + 4 <= Math.min(bytes.length, 64); offset += 4) {
      const brand = ascii(bytes, offset, offset + 4);
      if (brand === "avif" || brand === "avis") return "avif";
    }
  }

  return null;
}

export function getUploadRoot(): string {
  return path.resolve(process.cwd(), "storage", "uploads");
}

/**
 * Collect retained and newly selected images in the exact DOM/form order.
 * The uploader renders `${name}_existing` and `${name}_files` interleaved, so
 * the resulting order is the same order the admin sees in the preview list.
 */
export function collectImageEntries(formData: FormData, name: string): ImageFormEntry[] {
  const entries: ImageFormEntry[] = [];
  const existingKey = `${name}_existing`;
  const filesKey = `${name}_files`;

  for (const [key, value] of formData.entries()) {
    if (key === existingKey) {
      if (typeof value === "string" && value.trim()) {
        entries.push({ kind: "existing", value: value.trim() });
      }
    } else if (key === filesKey) {
      if (value instanceof File && value.size > 0) {
        entries.push({ kind: "file", file: value });
      }
    }
  }

  return entries;
}

export function hasImageUploader(formData: FormData, name: string): boolean {
  return formData.has(`${name}_existing`) || formData.has(`${name}_files`);
}

/**
 * Validate and persist one image inside storage/uploads/<folder>.
 * Returns the public path used by the app: /uploads/<folder>/<uuid>.<ext>.
 */
export async function saveImage(file: File, folder: UploadFolder): Promise<string> {
  if (!isUploadFolder(folder)) {
    throw new ImageUploadError("Folder gambar tidak valid.");
  }
  if (!(file instanceof File) || file.size <= 0) {
    throw new ImageUploadError("File gambar tidak valid.");
  }
  if (file.size > MAX_IMAGE_SIZE) {
    throw new ImageUploadError("Ukuran gambar maksimal 5 MB");
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detected = detectImageType(buffer);
  if (!detected) {
    throw new ImageUploadError(FORMAT_ERROR);
  }

  const extension = EXTENSION_BY_TYPE[detected];
  const filename = `${randomUUID()}.${extension}`;
  const directory = path.join(getUploadRoot(), folder);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), buffer, { flag: "wx" });

  return `/uploads/${folder}/${filename}`;
}

/**
 * Delete a locally stored image. External URLs and anything outside
 * /uploads/<folder>/ are ignored and never deleted.
 */
export async function deleteImage(imagePath: string | null | undefined): Promise<boolean> {
  if (typeof imagePath !== "string" || !isSafeLocalUploadPath(imagePath)) return false;

  let decoded: string;
  try {
    decoded = decodeURIComponent(imagePath);
  } catch {
    return false;
  }

  const relative = decoded.slice("/uploads/".length);
  const extension = relative.split(".").pop() ?? "";
  if (!isAllowedImageExtension(extension)) return false;

  const root = getUploadRoot();
  const target = path.resolve(root, ...relative.split("/"));
  const rootPrefix = root.endsWith(path.sep) ? root : `${root}${path.sep}`;
  if (!target.startsWith(rootPrefix)) return false;

  try {
    await unlink(target);
    return true;
  } catch {
    return false;
  }
}
