import {
  convertDocxToPdf,
  ProposalPreviewUnavailableError,
} from "@/server/proposals/convert-docx-to-pdf";
import { generateQuoteProposal } from "@/server/proposals/generate-proposal";

const DOCX_CONTENT_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export async function buildQuoteProposalResponse(
  quoteId: string,
  request: Request,
) {
  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") ?? "docx";
  const disposition =
    searchParams.get("disposition") === "attachment"
      ? "attachment"
      : "inline";
  const { buffer, filename } = await generateQuoteProposal(quoteId);

  if (format === "pdf") {
    const pdfBuffer = await convertDocxToPdf(buffer);
    const pdfFilename = filename.replace(/\.docx$/i, ".pdf");

    return new Response(new Uint8Array(pdfBuffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${disposition}; filename="${pdfFilename}"`,
        "Cache-Control": "no-store",
      },
    });
  }

  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": DOCX_CONTENT_TYPE,
      "Content-Disposition": `${disposition}; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}

export function quoteProposalErrorResponse(error: unknown) {
  if (error instanceof ProposalPreviewUnavailableError) {
    return Response.json({ error: error.message }, { status: 503 });
  }

  const message =
    error instanceof Error ? error.message : "Failed to generate proposal";
  const status = message === "Quote not found" ? 404 : 500;
  return Response.json({ error: message }, { status });
}
