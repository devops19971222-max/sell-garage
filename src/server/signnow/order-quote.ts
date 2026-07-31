import { db } from "@/lib/db";
import { isContractLockedQuoteStatus } from "@/domain/quote-status";
import { quoteStatusUpdateData } from "@/server/quotes/quote-status";
import type { PortalUser } from "@/lib/portal-auth";
import { getPortalQuote } from "@/server/portal/quotes";
import { convertDocxToPdf } from "@/server/proposals/convert-docx-to-pdf";
import { getSignNowConfig } from "@/server/signnow/config";
import {
  assignSignNowBrandToDocument,
  createSignNowEmbeddedInvite,
  createSignNowEmbeddedInviteLink,
  ensureSignNowCompletionWebhook,
  ensureSignNowNoWelcomeBrand,
  tryDeleteSignNowDocument,
  uploadSignNowDocument,
} from "@/server/signnow/client";
import { mergeCurrentDateIntoSignDoc } from "@/server/signnow/merge-sign-doc";

export class QuoteOrderError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "QuoteOrderError";
    this.status = status;
  }
}

function resolveSignerEmail(quote: { email?: string | null }, user: PortalUser) {
  const quoteEmail = quote.email?.trim();
  if (quoteEmail) return quoteEmail;
  return user.email;
}

function splitName(fullName: string) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Customer", lastName: "Signer" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "Signer" };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(" "),
  };
}

/** Remove an unsigned SignNow doc and clear it from the quote (best-effort). */
async function clearUnsignedSignNowDocument(
  quoteId: string,
  documentId: string | null | undefined,
) {
  if (!documentId) return;

  await tryDeleteSignNowDocument(documentId);

  await db.quote.update({
    where: { id: quoteId },
    data: { signNowDocumentId: null },
  });
}

export async function orderQuoteForSigning(quoteId: string, user: PortalUser) {
  const quote = await getPortalQuote(quoteId, user);
  if (!quote) {
    throw new QuoteOrderError("Quote not found", 404);
  }

  if (isContractLockedQuoteStatus(quote.status)) {
    throw new QuoteOrderError("This quote has already been signed.", 409);
  }

  const signerEmail = resolveSignerEmail(quote, user);
  if (!signerEmail) {
    throw new QuoteOrderError("A customer email is required before ordering.", 400);
  }

  // Replace any previous unsigned SignNow upload for this quote.
  if (quote.signNowDocumentId) {
    await clearUnsignedSignNowDocument(quoteId, quote.signNowDocumentId);
  }

  const fullName = user.name.trim() || "Customer";
  const { firstName, lastName } = splitName(fullName);
  const { appBaseUrl } = getSignNowConfig();
  const redirectUri = appBaseUrl
    ? `${appBaseUrl}/quotes/${quoteId}/signing-complete`
    : null;

  // 1) Fill today's date into Sign_Doc.docx
  // 2) Convert to PDF
  // 3) Upload modified PDF to SignNow for embedded signing
  let filledDocx: Buffer;
  try {
    filledDocx = mergeCurrentDateIntoSignDoc(new Date());
  } catch (error) {
    throw new QuoteOrderError(
      error instanceof Error ? error.message : "Failed to prepare signing document",
      500,
    );
  }

  const pdfBuffer = await convertDocxToPdf(filledDocx);
  const pdfFilename = `Sign_Doc-${quote.reference}.pdf`;

  await ensureSignNowCompletionWebhook();

  const documentId = await uploadSignNowDocument(pdfBuffer, pdfFilename);

  try {
    // Hide SignNow's "Hi, … / Get Started" welcome modal for this signing session.
    const brandId = await ensureSignNowNoWelcomeBrand();
    await assignSignNowBrandToDocument(documentId, brandId);

    const { inviteId } = await createSignNowEmbeddedInvite({
      documentId,
      signerEmail,
      firstName,
      lastName,
      fullName,
      redirectUri,
    });
    const signingUrl = await createSignNowEmbeddedInviteLink({
      documentId,
      inviteId,
    });

    const updated = await db.quote.update({
      where: { id: quoteId },
      data: {
        // Stay DRAFT until SignNow completion marks SIGNED.
        signNowDocumentId: documentId,
        email: quote.email?.trim() ? quote.email : signerEmail,
      },
      select: {
        id: true,
        status: true,
        email: true,
        signNowDocumentId: true,
        reference: true,
      },
    });

    return {
      quote: updated,
      signerEmail,
      documentId,
      signingUrl,
    };
  } catch (error) {
    // Upload succeeded but invite/brand/db failed — don't leave an orphan on SignNow.
    await tryDeleteSignNowDocument(documentId);
    throw error;
  }
}

/**
 * User closed the signing modal without finishing — delete the unsigned SignNow doc.
 */
export async function cancelUnsignedQuoteSigning(quoteId: string, user: PortalUser) {
  const quote = await getPortalQuote(quoteId, user);
  if (!quote) {
    throw new QuoteOrderError("Quote not found", 404);
  }

  if (isContractLockedQuoteStatus(quote.status)) {
    return { id: quote.id, status: quote.status, deleted: false };
  }

  if (!quote.signNowDocumentId) {
    return { id: quote.id, status: quote.status, deleted: false };
  }

  await clearUnsignedSignNowDocument(quoteId, quote.signNowDocumentId);

  return { id: quote.id, status: quote.status, deleted: true };
}

/** SignNow webhook: contract complete → SIGNED (deposit still due). */
export async function markQuoteSignedBySignNowDocument(documentId: string) {
  const quote = await db.quote.findFirst({
    where: { signNowDocumentId: documentId },
    select: { id: true, status: true, acceptedAt: true },
  });

  if (!quote) return null;

  if (isContractLockedQuoteStatus(quote.status)) {
    return quote;
  }

  return db.quote.update({
    where: { id: quote.id },
    data: quoteStatusUpdateData("SIGNED", quote),
    select: { id: true, status: true },
  });
}

/** @deprecated Use markQuoteSignedBySignNowDocument */
export const markQuoteAcceptedBySignNowDocument = markQuoteSignedBySignNowDocument;

export async function completeQuoteOrder(quoteId: string, user: PortalUser) {
  const quote = await getPortalQuote(quoteId, user);
  if (!quote) {
    throw new QuoteOrderError("Quote not found", 404);
  }

  if (isContractLockedQuoteStatus(quote.status)) {
    return { id: quote.id, status: quote.status };
  }

  if (quote.status === "REJECTED") {
    throw new QuoteOrderError("This quote was declined and cannot be signed.", 409);
  }

  if (!quote.signNowDocumentId) {
    throw new QuoteOrderError("No signing session found for this quote.", 400);
  }

  const current = await db.quote.findUnique({
    where: { id: quoteId },
    select: { status: true, acceptedAt: true },
  });

  return db.quote.update({
    where: { id: quoteId },
    data: quoteStatusUpdateData("SIGNED", current ?? undefined),
    select: { id: true, status: true },
  });
}
