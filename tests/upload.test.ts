import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { MAX_IMAGE_SIZE, collectImageEntries, deleteImage, hasImageUploader, saveImage } from "@/lib/upload";
import { isSafeImageSource, isSafeLocalUploadPath } from "@/lib/image-path";

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
const WEBP_SIGNATURE = Buffer.from("RIFF0000WEBP", "ascii");

let workDir: string;
let cwdSpy: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  workDir = await mkdtemp(path.join(tmpdir(), "zmstore-upload-"));
  cwdSpy = vi.spyOn(process, "cwd").mockReturnValue(workDir);
});

afterEach(async () => {
  cwdSpy.mockRestore();
  await rm(workDir, { recursive: true, force: true });
});

function imageFile(bytes: Uint8Array, name: string, type = "image/png") {
  return new File([bytes as unknown as BlobPart], name, { type });
}

describe("saveImage", () => {
  it("stores a valid PNG with a generated uuid filename", async () => {
    const content = Buffer.concat([PNG_SIGNATURE, Buffer.from("valid-image-content")]);
    const result = await saveImage(imageFile(content, "produk.png"), "products");

    expect(result).toMatch(/^\/uploads\/products\/[0-9a-f-]{36}\.png$/);
    const stored = await readFile(path.join(workDir, "storage", "uploads", "products", result.split("/").pop() as string));
    expect(Buffer.compare(stored, content)).toBe(0);
  });

  it("accepts JPEG and WebP signatures", async () => {
    const jpeg = await saveImage(imageFile(JPEG_SIGNATURE, "foto.jpeg", "image/jpeg"), "brands");
    const webp = await saveImage(imageFile(WEBP_SIGNATURE, "banner.webp", "image/webp"), "banners");

    expect(jpeg).toMatch(/^\/uploads\/brands\/[0-9a-f-]{36}\.jpg$/);
    expect(webp).toMatch(/^\/uploads\/banners\/[0-9a-f-]{36}\.webp$/);
  });

  it("rejects a fake extension whose bytes are not an allowed image", async () => {
    const file = imageFile(Buffer.from("bukan gambar sama sekali"), "palsu.jpg", "image/jpeg");
    await expect(saveImage(file, "products")).rejects.toThrow("Format harus JPG, PNG, WebP, atau AVIF");
  });

  it("rejects SVG content", async () => {
    const file = imageFile(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), "logo.svg", "image/svg+xml");
    await expect(saveImage(file, "brands")).rejects.toThrow("Format harus JPG, PNG, WebP, atau AVIF");
  });

  it("rejects files larger than 5 MB", async () => {
    const content = Buffer.alloc(MAX_IMAGE_SIZE + 1);
    PNG_SIGNATURE.copy(content, 0);
    await expect(saveImage(imageFile(content, "besar.png"), "products")).rejects.toThrow("Ukuran gambar maksimal 5 MB");
  });

  it("rejects an unknown storage folder", async () => {
    await expect(saveImage(imageFile(PNG_SIGNATURE, "x.png"), "../products" as never)).rejects.toThrow("Folder gambar tidak valid.");
  });
});

describe("deleteImage", () => {
  it("deletes a previously saved local image", async () => {
    const saved = await saveImage(imageFile(PNG_SIGNATURE, "hapus.png"), "products");
    expect(await deleteImage(saved)).toBe(true);

    await expect(
      readFile(path.join(workDir, "storage", "uploads", "products", saved.split("/").pop() as string)),
    ).rejects.toThrow();
  });

  it("rejects traversal attempts and leaves the target file untouched", async () => {
    const secret = path.join(workDir, "rahasia.png");
    await writeFile(secret, "jangan hapus");

    expect(await deleteImage("/uploads/../rahasia.png")).toBe(false);
    expect(await deleteImage("/uploads/products/../../rahasia.png")).toBe(false);
    expect(await deleteImage("/uploads/products/%2e%2e/rahasia.png")).toBe(false);
    expect(await deleteImage("https://contoh.com/gambar.png")).toBe(false);
    expect(await deleteImage("storage/uploads/products/gambar.png")).toBe(false);

    expect(await readFile(secret, "utf8")).toBe("jangan hapus");
  });

  it("rejects unsafe local paths before touching the filesystem", () => {
    expect(isSafeLocalUploadPath("/uploads/products/3f2a-c1.png")).toBe(true);
    expect(isSafeLocalUploadPath("/uploads/products/../rahasia.png")).toBe(false);
    expect(isSafeLocalUploadPath("/uploads/other/file.png")).toBe(false);
    expect(isSafeLocalUploadPath("/uploads/products/file.exe")).toBe(false);
  });
});

describe("image form contract", () => {
  it("keeps interleaved existing/new image order and ignores the empty marker", () => {
    const formData = new FormData();
    formData.append("images_existing", "");
    formData.append("images_existing", "/uploads/products/lama-1.png");
    formData.append("images_files", imageFile(PNG_SIGNATURE, "baru.jpg", "image/jpeg"));
    formData.append("images_existing", "https://images.unsplash.com/foto.jpg");

    const entries = collectImageEntries(formData, "images");
    expect(entries.map((entry) => entry.kind)).toEqual(["existing", "file", "existing"]);
    expect(entries[0].kind === "existing" && entries[0].value).toBe("/uploads/products/lama-1.png");
    expect(entries[2].kind === "existing" && entries[2].value).toBe("https://images.unsplash.com/foto.jpg");
    expect(hasImageUploader(formData, "images")).toBe(true);
  });

  it("accepts https and local upload paths but rejects plain http", () => {
    expect(isSafeImageSource("https://images.unsplash.com/foto.jpg")).toBe(true);
    expect(isSafeImageSource("/uploads/banners/3f2a-c1.webp")).toBe(true);
    expect(isSafeImageSource("http://contoh.com/foto.jpg")).toBe(false);
    expect(isSafeImageSource("javascript:alert(1)")).toBe(false);
  });
});
