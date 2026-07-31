import { getSignNowAccessToken } from "@/server/signnow/auth";
import { getSignNowConfig } from "@/server/signnow/config";
import {
  addSignNowSignatureFieldsFromTemplate,
  getSignNowDocument,
  getSignNowTemplateSignatureLayouts,
} from "@/server/signnow/documents";
import {
  errorMessage,
  parseJsonSafe,
  type EmbeddedInvite,
  type SignNowDocument,
} from "@/server/signnow/shared";

function resolveRoleId(document: SignNowDocument, roleName = "Signer 1") {
  const roles = document.roles ?? [];
  const match =
    roles.find((role) => role.name === roleName) ??
    roles.find((role) => Boolean(role.unique_id || role.id)) ??
    null;
  const roleId = match?.unique_id ?? match?.id;
  if (!roleId) {
    throw new Error("SignNow document is missing a signer role id");
  }
  return roleId;
}

export async function createSignNowEmbeddedInvite(options: {
  documentId: string;
  signerEmail: string;
  firstName?: string;
  lastName?: string;
  /** Full legal name — used so SignNow Name fields default to more than first name. */
  fullName?: string;
  redirectUri?: string | null;
  roleName?: string;
}) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();

  const layouts = await getSignNowTemplateSignatureLayouts();
  const { roleName: templateRoleName } = await addSignNowSignatureFieldsFromTemplate(
    options.documentId,
    layouts,
  );
  const roleName = options.roleName ?? templateRoleName;
  const document = await getSignNowDocument(options.documentId);
  const roleId = resolveRoleId(document, roleName);

  // SignNow's Name / printed-name fields default from invite first_name, not first+last.
  const fullName =
    options.fullName?.trim() ||
    [options.firstName, options.lastName].filter(Boolean).join(" ").trim() ||
    "Customer Signer";
  const lastName = options.lastName?.trim() || "Signer";

  const inviteBody: Record<string, unknown> = {
    invites: [
      {
        email: options.signerEmail,
        role_id: roleId,
        order: 1,
        auth_method: "none",
        first_name: fullName,
        last_name: lastName,
        prefill_signature_name: fullName,
        ...(options.redirectUri ? { redirect_uri: options.redirectUri } : {}),
      },
    ],
  };

  const response = await fetch(
    `${apiBaseUrl}/v2/documents/${options.documentId}/embedded-invites`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(inviteBody),
    },
  );

  const payload = (await parseJsonSafe(response)) as
    | { data?: EmbeddedInvite[] }
    | EmbeddedInvite[]
    | null;

  if (!response.ok) {
    throw new Error(errorMessage(payload, "Failed to create SignNow embedded invite"));
  }

  const invites = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];
  const inviteId = invites[0]?.id;
  if (!inviteId) {
    throw new Error("SignNow embedded invite did not return an invite id");
  }

  return { inviteId, roleId };
}

export async function createSignNowEmbeddedInviteLink(options: {
  documentId: string;
  inviteId: string;
  linkExpirationMinutes?: number;
}) {
  const accessToken = await getSignNowAccessToken();
  const { apiBaseUrl } = getSignNowConfig();
  const linkExpiration = Math.min(
    45,
    Math.max(15, options.linkExpirationMinutes ?? 45),
  );

  const response = await fetch(
    `${apiBaseUrl}/v2/documents/${options.documentId}/embedded-invites/${options.inviteId}/link/`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_method: "none",
        link_expiration: linkExpiration,
      }),
    },
  );

  const payload = (await parseJsonSafe(response)) as
    | { data?: { link?: string }; link?: string }
    | null;

  if (!response.ok) {
    throw new Error(errorMessage(payload, "Failed to create SignNow signing link"));
  }

  const link = payload?.data?.link ?? payload?.link;
  if (!link) {
    throw new Error("SignNow did not return an embedded signing link");
  }

  return link;
}
