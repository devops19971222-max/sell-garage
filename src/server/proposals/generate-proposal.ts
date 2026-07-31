import { db } from "@/lib/db";
import { mergeQuoteIntoDocx } from "@/server/proposals/merge-quote-docx";
import { buildProposalBomContext } from "@/server/proposals/proposal-bom-context";
import { getQuoteById } from "@/server/quotes/quote.repository";

async function loadProposalBomContext() {
  const bomLines = await db.materialBomLine.findMany({
    where: { component: "Beam" },
    select: {
      productCode: true,
      structureType: true,
      component: true,
      lengthLf: true,
    },
  });

  return buildProposalBomContext(bomLines);
}

export async function generateQuoteProposal(quoteId: string) {
  const quote = await getQuoteById(quoteId);

  if (!quote) {
    throw new Error("Quote not found");
  }

  const bomContext = await loadProposalBomContext();
  const buffer = mergeQuoteIntoDocx(quote, bomContext);
  const filename = `${quote.reference}-proposal.docx`;

  return { buffer, filename, quote };
}
