/** Barrel re-export — preserves `@/server/signnow/client` public API after the split. */

export type { SignNowSignatureLayout } from "@/server/signnow/shared";

export { getSignNowAccessToken } from "@/server/signnow/auth";

export {
  uploadSignNowDocument,
  deleteSignNowDocument,
  tryDeleteSignNowDocument,
  getSignNowDocument,
  findSignNowTemplateIdByName,
  getSignNowDocumentGroupTemplate,
  getSignatureLayoutsFromDocumentGroupTemplate,
  getSignNowTemplateSignatureLayouts,
  addSignNowSignatureFieldsFromTemplate,
} from "@/server/signnow/documents";

export {
  createSignNowEmbeddedInvite,
  createSignNowEmbeddedInviteLink,
} from "@/server/signnow/invites";

export {
  assignSignNowBrandToDocument,
  ensureSignNowNoWelcomeBrand,
  ensureSignNowCompletionWebhook,
} from "@/server/signnow/brands-webhooks";
