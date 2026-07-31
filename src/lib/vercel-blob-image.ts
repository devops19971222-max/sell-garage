import { del, put } from "@vercel/blob";

export const IMAGE_EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function extensionForImageMime(mimeType: string) {
  return IMAGE_EXT_BY_MIME[mimeType] ?? null;
}

export function isVercelBlobUrl(url: string) {
  try {
    const { hostname } = new URL(url);
    return hostname.endsWith(".blob.vercel-storage.com");
  } catch {
    return false;
  }
}

export function isVercelBlobConfigured() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

export async function saveVercelBlobImage({
  pathname,
  mimeType,
  bytes,
}: {
  pathname: string;
  mimeType: string;
  bytes: Buffer;
}) {
  return put(pathname, bytes, {
    access: "public",
    contentType: mimeType,
    addRandomSuffix: true,
    cacheControlMaxAge: 60 * 60 * 24 * 30,
  });
}

export async function deleteVercelBlobImage(publicUrl: string | null | undefined) {
  if (!publicUrl) return;
  if (!isVercelBlobUrl(publicUrl)) return;

  try {
    await del(publicUrl);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    // Missing blob is fine (already deleted or never uploaded to this store).
    if (/not found|404/i.test(message)) return;
    throw error;
  }
}
