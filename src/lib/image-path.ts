/**
 * Pure helpers shared by server (upload/route/actions), validation schemas,
 * and the client upload component. Keep this module free of Node-only imports.
 */

export const UPLOAD_FOLDERS = ["products", "banners", "categories", "brands"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 10;

export const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "avif"] as const;
export type AllowedImageExtension = (typeof ALLOWED_IMAGE_EXTENSIONS)[number];

export const IMAGE_CONTENT_TYPES: Record<AllowedImageExtension, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

const ALLOWED_EXTENSION_SET = new Set<string>(ALLOWED_IMAGE_EXTENSIONS);

export function isAllowedImageExtension(value: string): value is AllowedImageExtension {
  return ALLOWED_EXTENSION_SET.has(value.toLowerCase());
}

export function isUploadFolder(value: string): value is UploadFolder {
  return (UPLOAD_FOLDERS as readonly string[]).includes(value);
}

/**
 * A locally stored image must look like:
 *   /uploads/<allowed-folder>/<uuid>.<allowed-extension>
 * Rejects traversal, absolute paths, encoded separators and unknown folders.
 */
export function isSafeLocalUploadPath(value: string): boolean {
  if (typeof value !== "string" || !value.startsWith("/uploads/")) return false;

  let decoded: string;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    return false;
  }

  if (!decoded.startsWith("/uploads/")) return false;
  if (decoded.includes("\0") || decoded.includes("\\")) return false;

  const parts = decoded.slice("/uploads/".length).split("/");
  if (parts.length !== 2) return false;

  const [folder, filename] = parts;
  if (!isUploadFolder(folder) || !filename) return false;
  if (filename.startsWith(".") || filename.includes("..")) return false;
  if (!/^[A-Za-z0-9-]+\.[A-Za-z0-9]+$/.test(filename)) return false;

  const extension = filename.split(".").pop() ?? "";
  return isAllowedImageExtension(extension);
}

/** Local /uploads path or an absolute https URL. */
export function isSafeImageSource(value: string): boolean {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/uploads/")) return isSafeLocalUploadPath(trimmed);

  try {
    const url = new URL(trimmed);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}
