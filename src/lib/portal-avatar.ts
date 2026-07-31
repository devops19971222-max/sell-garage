import {
  deleteVercelBlobImage,
  extensionForImageMime,
  isVercelBlobConfigured,
  saveVercelBlobImage,
} from "@/lib/vercel-blob-image";

export const PORTAL_AVATAR_MAX_BYTES = 2 * 1024 * 1024;
export const PORTAL_AVATAR_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

export function extensionForAvatarMime(mimeType: string) {
  return extensionForImageMime(mimeType);
}

export async function savePortalAvatarFile(
  userId: string,
  mimeType: string,
  bytes: Buffer,
  previousUrl: string | null,
) {
  const ext = extensionForAvatarMime(mimeType);
  if (!ext) {
    throw new Error("Unsupported image type");
  }

  if (!isVercelBlobConfigured()) {
    throw new Error(
      "Avatar storage is not configured. Set BLOB_READ_WRITE_TOKEN (Vercel Blob).",
    );
  }

  const blob = await saveVercelBlobImage({
    pathname: `avatars/${userId}.${ext}`,
    mimeType,
    bytes,
  });

  if (previousUrl && previousUrl !== blob.url) {
    await deletePortalAvatarFile(previousUrl);
  }

  return blob.url;
}

export async function deletePortalAvatarFile(publicUrl: string | null | undefined) {
  // Legacy local paths (/uploads/avatars/...) are not stored on Vercel — ignore them.
  await deleteVercelBlobImage(publicUrl);
}
