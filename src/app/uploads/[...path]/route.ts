import { readFile } from "node:fs/promises";
import path from "node:path";
import { IMAGE_CONTENT_TYPES, isAllowedImageExtension, isUploadFolder } from "@/lib/image-path";
import { getUploadRoot } from "@/lib/upload";

export const dynamic = "force-dynamic";

function notFound() {
  return new Response("Gambar tidak ditemukan.", { status: 404 });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> },
) {
  const { path: segments } = await params;
  if (!segments?.length) return notFound();

  if (
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        segment.includes("/") ||
        segment.includes("\\") ||
        segment.includes("\0"),
    )
  ) {
    return notFound();
  }

  if (!isUploadFolder(segments[0])) return notFound();

  const filename = segments[segments.length - 1];
  const extension = path.extname(filename).slice(1).toLowerCase();
  if (!isAllowedImageExtension(extension)) return notFound();

  const root = getUploadRoot();
  const target = path.resolve(root, ...segments);
  const rootPrefix = root.endsWith(path.sep) ? root : `${root}${path.sep}`;
  if (!target.startsWith(rootPrefix)) return notFound();

  try {
    const file = await readFile(target);
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": IMAGE_CONTENT_TYPES[extension],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return notFound();
  }
}
