import { getSignNowAccessToken } from "@/server/signnow/auth";
import { getSignNowConfig } from "@/server/signnow/config";
import { getSignNowDocument } from "@/server/signnow/document-crud";
import {
  errorMessage,
  parseJsonSafe,
  signNowCaches,
  type DocumentGroupTemplateView,
  type FolderListItem,
  type SignNowDocument,
  type SignNowSignatureLayout,
} from "@/server/signnow/shared";

export type { SignNowSignatureLayout };

function extractSignatureLayouts(document: SignNowDocument): SignNowSignatureLayout[] {
  const fields = document.fields ?? [];
  const layouts: SignNowSignatureLayout[] = [];

  for (const field of fields) {
    const type = (field.type ?? "").toLowerCase();
    if (type !== "signature" && type !== "initials") continue;

    const attrs = field.json_attributes ?? {};
    if (
      attrs.page_number === undefined ||
      attrs.x === undefined ||
      attrs.y === undefined ||
      attrs.width === undefined ||
      attrs.height === undefined
    ) {
      continue;
    }

    layouts.push({
      pageNumber: Number(attrs.page_number),
      x: Number(attrs.x),
      y: Number(attrs.y),
      width: Number(attrs.width),
      height: Number(attrs.height),
      roleName: field.role?.trim() || "Signer 1",
      fieldName: attrs.name?.trim() || field.id || "customer_signature",
      required: attrs.required !== false,
    });
  }

  return layouts;
}

async function listSignNowFolders() {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(`${apiBaseUrl}/folder`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
  });

  const payload = (await parseJsonSafe(response)) as FolderListItem | FolderListItem[] | null;
  if (!response.ok) {
    throw new Error(errorMessage(payload, "Failed to list SignNow folders"));
  }

  if (Array.isArray(payload)) return payload;
  if (payload?.folders) return payload.folders;
  return payload ? [payload] : [];
}

async function getSignNowFolder(folderId: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const response = await fetch(
    `${apiBaseUrl}/folder/${folderId}?include_documents_subfolders=true&limit=100`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    },
  );

  const payload = (await parseJsonSafe(response)) as FolderListItem | null;
  if (!response.ok || !payload) {
    throw new Error(errorMessage(payload, "Failed to load SignNow folder"));
  }

  return payload;
}

function findFolderByName(folders: FolderListItem[], name: string): FolderListItem | null {
  const needle = name.trim().toLowerCase();
  for (const folder of folders) {
    if ((folder.name ?? "").trim().toLowerCase() === needle) return folder;
    if (folder.folders?.length) {
      const nested = findFolderByName(folder.folders, name);
      if (nested) return nested;
    }
  }
  return null;
}

export async function findSignNowTemplateIdByName(templateName: string) {
  const folders = await listSignNowFolders();
  const templatesFolder =
    findFolderByName(folders, "Templates") ??
    findFolderByName(folders, "Template") ??
    null;

  if (!templatesFolder?.id) {
    throw new Error('SignNow "Templates" folder was not found');
  }

  const folder = await getSignNowFolder(templatesFolder.id);
  const needle = templateName.trim().toLowerCase();
  const match = (folder.documents ?? []).find((doc) => {
    const name = (doc.document_name ?? doc.name ?? "").trim().toLowerCase();
    return name === needle;
  });

  if (!match?.id) {
    throw new Error(
      `SignNow template "${templateName}" was not found in the Templates folder`,
    );
  }

  return match.id;
}

/** Load a document group template (My Templates / document-group-template URL). */
export async function getSignNowDocumentGroupTemplate(groupTemplateId: string) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const endpoints = [
    `${apiBaseUrl}/documentgroup/template/${groupTemplateId}`,
    `${apiBaseUrl}/v2/document-group-templates/${groupTemplateId}`,
  ];

  let lastError = "Failed to load SignNow document group template";

  for (const url of endpoints) {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
    });
    const payload = (await parseJsonSafe(response)) as DocumentGroupTemplateView | null;
    if (response.ok && payload) {
      return payload;
    }
    lastError = errorMessage(payload, `Failed to load document group template (${response.status})`);
  }

  throw new Error(lastError);
}

function nestedTemplatesFromGroup(view: DocumentGroupTemplateView) {
  if (Array.isArray(view.templates) && view.templates.length > 0) {
    return view.templates;
  }
  if (Array.isArray(view.data?.templates) && view.data.templates.length > 0) {
    return view.data.templates;
  }
  return [];
}

/**
 * Resolve signature layouts from a document group template by reading its nested
 * document template(s) and copying signature field coordinates.
 */
export async function getSignatureLayoutsFromDocumentGroupTemplate(
  groupTemplateId: string,
): Promise<SignNowSignatureLayout[]> {
  const group = await getSignNowDocumentGroupTemplate(groupTemplateId);
  const nested = nestedTemplatesFromGroup(group);

  if (nested.length === 0) {
    throw new Error(
      "Document group template has no nested documents. Open it in SignNow and ensure Sign_Doc is attached.",
    );
  }

  const layouts: SignNowSignatureLayout[] = [];

  for (const item of nested) {
    // Some group-template payloads already include fields; otherwise fetch the document.
    const inlineLayouts = extractSignatureLayouts(item as SignNowDocument);
    if (inlineLayouts.length > 0) {
      layouts.push(...inlineLayouts);
      continue;
    }

    if (!item.id) continue;
    const document = await getSignNowDocument(item.id);
    layouts.push(...extractSignatureLayouts(document));
  }

  if (layouts.length === 0) {
    throw new Error(
      'Document group template has no signature fields. Click "Edit Template", place Signature on Name, and save.',
    );
  }

  return layouts;
}

/** Resolve signature field layout from the configured SignNow template. */
export async function getSignNowTemplateSignatureLayouts(): Promise<SignNowSignatureLayout[]> {
  const { documentGroupTemplateId, templateId, templateName } = getSignNowConfig();
  const cacheKey =
    documentGroupTemplateId ||
    templateId ||
    templateName ||
    "missing-template-config";
  const now = Date.now();

  if (
    signNowCaches.signatureLayoutCache &&
    signNowCaches.signatureLayoutCache.key === cacheKey &&
    signNowCaches.signatureLayoutCache.expiresAtMs > now
  ) {
    return signNowCaches.signatureLayoutCache.layouts;
  }

  let layouts: SignNowSignatureLayout[] = [];
  let label = "SignNow template";

  if (documentGroupTemplateId) {
    label = `document group template ${documentGroupTemplateId}`;
    layouts = await getSignatureLayoutsFromDocumentGroupTemplate(documentGroupTemplateId);
  } else if (templateId) {
    label = `template ${templateId}`;
    const templateDocument = await getSignNowDocument(templateId);
    layouts = extractSignatureLayouts(templateDocument);
  } else if (templateName) {
    label = `template "${templateName}"`;
    const resolvedTemplateId = await findSignNowTemplateIdByName(templateName);
    const templateDocument = await getSignNowDocument(resolvedTemplateId);
    layouts = extractSignatureLayouts(templateDocument);
  } else {
    throw new Error(
      "SignNow template is not configured. Set SIGNNOW_DOCUMENT_GROUP_TEMPLATE_ID in env.",
    );
  }

  if (layouts.length === 0) {
    throw new Error(
      `${label} has no signature fields. Open the template and place a Signature field on Name.`,
    );
  }

  signNowCaches.signatureLayoutCache = {
    key: cacheKey,
    layouts,
    expiresAtMs: now + 10 * 60_000,
  };

  return layouts;
}

/** Add signature fields copied from the SignNow template layout. */
export async function addSignNowSignatureFieldsFromTemplate(
  documentId: string,
  layouts?: SignNowSignatureLayout[],
) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();
  const resolvedLayouts = layouts ?? (await getSignNowTemplateSignatureLayouts());

  const response = await fetch(`${apiBaseUrl}/document/${documentId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      fields: resolvedLayouts.map((layout) => ({
        page_number: layout.pageNumber,
        type: "signature",
        name: layout.fieldName,
        role: layout.roleName,
        required: layout.required,
        height: layout.height,
        width: layout.width,
        x: layout.x,
        y: layout.y,
      })),
      client_timestamp: Math.floor(Date.now() / 1000),
    }),
  });

  const payload = await parseJsonSafe(response);
  if (!response.ok) {
    throw new Error(errorMessage(payload, "Failed to add signature field to SignNow document"));
  }

  return {
    payload,
    roleName: resolvedLayouts[0]?.roleName ?? "Signer 1",
  };
}
