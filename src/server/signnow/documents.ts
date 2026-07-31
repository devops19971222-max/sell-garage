/** Barrel — preserves `@/server/signnow/documents` public API after the split. */

export type { SignNowSignatureLayout } from "@/server/signnow/shared";

export {
  uploadSignNowDocument,
  deleteSignNowDocument,
  tryDeleteSignNowDocument,
  getSignNowDocument,
} from "@/server/signnow/document-crud";

export {
  findSignNowTemplateIdByName,
  getSignNowDocumentGroupTemplate,
  getSignatureLayoutsFromDocumentGroupTemplate,
  getSignNowTemplateSignatureLayouts,
  addSignNowSignatureFieldsFromTemplate,
} from "@/server/signnow/document-templates";
