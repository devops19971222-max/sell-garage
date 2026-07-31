export type TokenCache = {
  accessToken: string;
  expiresAtMs: number;
};

export type SignNowRole = {
  unique_id?: string;
  id?: string;
  name?: string;
};

export type SignNowFieldAttributes = {
  page_number?: number;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  required?: boolean;
  name?: string;
};

export type SignNowField = {
  id?: string;
  type?: string;
  role?: string;
  role_id?: string;
  json_attributes?: SignNowFieldAttributes;
};

export type SignNowDocument = {
  id?: string;
  document_name?: string;
  name?: string;
  roles?: SignNowRole[];
  fields?: SignNowField[];
};

export type EmbeddedInvite = {
  id?: string;
  role_id?: string;
  email?: string;
};

export type SignNowSignatureLayout = {
  pageNumber: number;
  x: number;
  y: number;
  width: number;
  height: number;
  roleName: string;
  fieldName: string;
  required: boolean;
};

export type FolderListItem = {
  id?: string;
  name?: string;
  documents?: Array<{
    id?: string;
    document_name?: string;
    name?: string;
  }>;
  folders?: FolderListItem[];
};

export type DocumentGroupTemplateView = {
  id?: string;
  group_name?: string;
  templates?: Array<{
    id?: string;
    document_name?: string;
    name?: string;
    roles?: SignNowRole[];
    fields?: SignNowField[];
  }>;
  data?: {
    id?: string;
    group_name?: string;
    templates?: Array<{
      id?: string;
      document_name?: string;
      name?: string;
    }>;
  };
};

export type SignNowBrandListItem = {
  title?: string;
  unique_id?: string;
  id?: string;
  owner_type?: string;
};

/**
 * Shared in-process caches — single module instance so auth/documents/brands/webhooks
 * all see the same token, brand, layout, and webhook state.
 */
export const signNowCaches = {
  tokenCache: null as TokenCache | null,
  webhookEnsured: false,
  noWelcomeBrandId: null as string | null,
  signatureLayoutCache: null as {
    key: string;
    layouts: SignNowSignatureLayout[];
    expiresAtMs: number;
  } | null,
};

export async function parseJsonSafe(response: Response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return { raw: text };
  }
}

export function errorMessage(payload: unknown, fallback: string) {
  if (!payload || typeof payload !== "object") return fallback;
  const record = payload as Record<string, unknown>;
  if (typeof record.error === "string") return record.error;
  if (typeof record.message === "string") return record.message;
  if (Array.isArray(record.errors) && record.errors[0]) {
    const first = record.errors[0];
    if (typeof first === "string") return first;
    if (first && typeof first === "object" && "message" in first) {
      const message = (first as { message?: unknown }).message;
      if (typeof message === "string") return message;
    }
  }
  return fallback;
}

export function contentTypeForFilename(filename: string) {
  if (/\.pdf$/i.test(filename)) return "application/pdf";
  if (/\.docx$/i.test(filename)) {
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  }
  return "application/octet-stream";
}
