import fs from "node:fs";
import path from "node:path";
import AdmZip from "adm-zip";
import { applyFinishTableToDocumentXml } from "@/server/proposals/merge-finish-table";
import { applyStructuresTableToDocumentXml } from "@/server/proposals/merge-structures-table";
import {
  buildQuoteProposalReplacements,
  type QuoteForProposal,
} from "@/server/proposals/quote-proposal-fields";
import { buildFinishTableRows } from "@/server/proposals/quote-finish-table";
import {
  buildStructureTableRows,
  resolveProposalBuildings,
} from "@/server/proposals/quote-structure-table";
import type { ProposalBomContext } from "@/server/proposals/proposal-bom-context";
import { fillValueCellAfterLabel } from "@/server/proposals/docx-table-cells";
import { resolveProposalTableLayoutForQuote } from "@/server/proposals/proposal-table-layout";

const TEMPLATE_PATH = path.join(process.cwd(), "src/data/NEXTSPAN_Template.docx");

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function textNode(value: string) {
  return `<w:t>${escapeXml(value)}</w:t>`;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function replaceExactTextNode(xml: string, from: string, to: string) {
  const pattern = new RegExp(
    `<w:t(?: xml:space="preserve")?>${escapeRegex(from)}</w:t>`,
    "g",
  );
  return xml.replace(pattern, textNode(to));
}

function replaceTrimmedTextNode(xml: string, from: string, to: string) {
  const fromTrimmed = from.trim();

  return xml.replace(/<w:t([^>]*)>([^<]*)<\/w:t>/g, (full, attributes, content) => {
    if (content.trim() !== fromTrimmed) {
      return full;
    }

    const leadingWhitespace = content.match(/^\s*/)?.[0] ?? "";
    const nextContent = leadingWhitespace ? `${leadingWhitespace}${to}` : to;

    return `<w:t${attributes}>${escapeXml(nextContent)}</w:t>`;
  });
}

export function applyQuoteDataToDocumentXml(
  xml: string,
  quote: QuoteForProposal,
  bomContext: ProposalBomContext,
) {
  const values = buildQuoteProposalReplacements(quote);

  let next = xml;

  next = replaceExactTextNode(next, "C94564A", values.proposalEstimateNo);
  next = replaceExactTextNode(next, "La Quinta", values.projectName);
  next = replaceTrimmedTextNode(next, "$875,152.12", values.totalPrice);

  // Swapped layout: Structures Delivery on the left, customer info on the right.
  // Shared labels use occurrence 0 = left/delivery, 1 = right/customer.
  next = fillValueCellAfterLabel(next, "Street Name:", values.deliveryStreetName, 0);
  next = fillValueCellAfterLabel(next, "Exterior Number:", values.deliveryExteriorNumber);
  next = fillValueCellAfterLabel(next, "City:", values.deliveryCity, 0);
  next = fillValueCellAfterLabel(next, "State:", values.deliveryState, 0);
  next = fillValueCellAfterLabel(next, "ZIP Code:", values.deliveryZipCode, 0);
  next = fillValueCellAfterLabel(next, "Reference:", values.deliveryReference);
  next = fillValueCellAfterLabel(next, "Other:", values.deliveryOther);

  // Date cell must show the quote's createdAt (see buildQuoteProposalReplacements).
  next = fillValueCellAfterLabel(next, "Date:", values.quoteDate);
  next = fillValueCellAfterLabel(next, "Contact Name:", values.contactName);
  next = fillValueCellAfterLabel(next, "Company:", values.company);
  next = fillValueCellAfterLabel(next, "Street Name:", values.customerStreetName, 1);
  next = fillValueCellAfterLabel(next, "Interior Number:", values.customerInteriorNumber);
  next = fillValueCellAfterLabel(next, "City:", values.customerCity, 1);
  next = fillValueCellAfterLabel(next, "State:", values.customerState, 1);
  next = fillValueCellAfterLabel(next, "ZIP Code:", values.customerZipCode, 1);
  next = fillValueCellAfterLabel(next, "Email:", values.customerEmail);
  next = fillValueCellAfterLabel(next, "Telephone", values.customerTelephone);

  const buildings = resolveProposalBuildings(quote);
  const structureTable = buildStructureTableRows(buildings, bomContext);
  const finishTable = buildFinishTableRows(buildings);
  const tableLayout = resolveProposalTableLayoutForQuote(
    structureTable.rows,
    structureTable.totals,
    finishTable,
  );

  next = applyStructuresTableToDocumentXml(
    next,
    structureTable.rows,
    structureTable.totals,
    tableLayout,
  );

  next = applyFinishTableToDocumentXml(next, finishTable, tableLayout);

  return next;
}

function resolveTemplatePath() {
  if (fs.existsSync(TEMPLATE_PATH)) {
    return TEMPLATE_PATH;
  }

  throw new Error(
    "Proposal template not found. Expected src/data/NEXTSPAN_Template.docx in the project.",
  );
}

export function mergeQuoteIntoDocx(quote: QuoteForProposal, bomContext: ProposalBomContext) {
  const zip = new AdmZip(resolveTemplatePath());
  const entry = zip.getEntry("word/document.xml");

  if (!entry) {
    throw new Error("word/document.xml was not found in the proposal template.");
  }

  const originalXml = entry.getData().toString("utf8");
  const updatedXml = applyQuoteDataToDocumentXml(originalXml, quote, bomContext);
  zip.updateFile("word/document.xml", Buffer.from(updatedXml, "utf8"));

  return zip.toBuffer();
}
