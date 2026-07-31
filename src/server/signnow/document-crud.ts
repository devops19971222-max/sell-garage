import { getSignNowAccessToken } from "@/server/signnow/auth";
import { getSignNowConfig } from "@/server/signnow/config";
import {
  contentTypeForFilename,
  errorMessage,
  parseJsonSafe,
  type SignNowDocument,
} from "@/server/signnow/shared";

export async function uploadSignNowDocument(file: Buffer, filename: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const form = new FormData();
  form.append(
    "file",
    new Blob([new Uint8Array(file)], { type: contentTypeForFilename(filename) }),
    filename,
  );

  const response = await fetch(`${apiBaseUrl}/document`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    body: form,
  });

  const payload = (await parseJsonSafe(response)) as { id?: string } | null;
  if (!response.ok || !payload?.id) {
    throw new Error(errorMessage(payload, "Failed to upload document to SignNow"));
  }

  return payload.id;
}

/**
 * Delete a SignNow document (and cancel embedded invites when possible).
 * Treats already-missing documents as success.
 */
export async function deleteSignNowDocument(documentId: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    Accept: "application/json",
  };

  // Best-effort: cancel embedded invites so the doc can be removed cleanly.
  try {
    await fetch(`${apiBaseUrl}/v2/documents/${documentId}/embedded-invites`, {
      method: "DELETE",
      headers,
    });
  } catch {
    // Ignore — document delete below is the real cleanup.
  }

  const response = await fetch(
    `${apiBaseUrl}/document/${documentId}?cancel_invites=1`,
    {
      method: "DELETE",
      headers,
    },
  );

  if (response.ok || response.status === 404) {
    return;
  }

  const payload = await parseJsonSafe(response);
  throw new Error(errorMessage(payload, "Failed to delete SignNow document"));
}

/** Best-effort delete — logs and never throws (used for abandon / replace flows). */
export async function tryDeleteSignNowDocument(documentId: string) {
  try {
    await deleteSignNowDocument(documentId);
  } catch (error) {
    console.warn(
      "[signnow] failed to delete unsigned document",
      documentId,
      error instanceof Error ? error.message : error,
    );
  }
}

export async function getSignNowDocument(documentId: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(`${apiBaseUrl}/document/${documentId}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  const payload = (await parseJsonSafe(response)) as SignNowDocument | null;
  if (!response.ok || !payload) {
    throw new Error(errorMessage(payload, "Failed to load SignNow document"));
  }

  return payload;
}
