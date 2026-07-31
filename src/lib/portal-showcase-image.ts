import {
  deleteVercelBlobImage,
  extensionForImageMime,
  isVercelBlobConfigured,
  saveVercelBlobImage,
} from "@/lib/vercel-blob-image";

export const PORTAL_SHOWCASE_IMAGE_MAX_BYTES = 4 * 1024 * 1024;
export const PORTAL_SHOWCASE_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export function extensionForShowcaseImageMime(mimeType: string) {
  return extensionForImageMime(mimeType);
}

export async function savePortalShowcaseImageFile(
  projectKey: string,
  mimeType: string,
  bytes: Buffer,
  previousUrl: string | null,
) {
  const ext = extensionForShowcaseImageMime(mimeType);
  if (!ext) {
    throw new Error("Unsupported image type");
  }

  if (!isVercelBlobConfigured()) {
    throw new Error(
      "Image storage is not configured. Set BLOB_READ_WRITE_TOKEN (Vercel Blob).",
    );
  }

  const blob = await saveVercelBlobImage({
    pathname: `showcase-projects/${projectKey}.${ext}`,
    mimeType,
    bytes,
  });

  if (previousUrl && previousUrl !== blob.url) {
    await deletePortalShowcaseImageFile(previousUrl);
  }

  return blob.url;
}

export async function deletePortalShowcaseImageFile(publicUrl: string | null | undefined) {
  await deleteVercelBlobImage(publicUrl);
}
