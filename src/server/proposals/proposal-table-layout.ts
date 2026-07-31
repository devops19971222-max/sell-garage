import {
  resolveProposalTableLayout,
  type ProposalTableColumnContent,
  type ProposalTableLayout,
} from "@/server/proposals/docx-table-cells";
import type { FinishTableRow } from "@/server/proposals/quote-finish-table";
import type { StructureTableRow, StructureTableTotals } from "@/server/proposals/quote-structure-table";

export const STRUCTURES_TABLE_HEADERS = [
  "Structure No.",
  "Width",
  "Depth",
  "Parking Spaces",
  "Model",
  "Type",
  "Square Feet",
] as const;

export const FINISH_TABLE_HEADERS = [
  "Structure No.",
  "Roof Type",
  "Finish",
  "Color",
  "Trim",
  "Angle",
  "Clear Height",
] as const;

export function formatProposalTableNumber(value: number) {
  if (Number.isInteger(value)) {
    return value.toLocaleString("en-US");
  }

  return value.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export function buildProposalTableColumnContent(
  structureRows: StructureTableRow[],
  structureTotals: StructureTableTotals,
  finishRows: FinishTableRow[],
): ProposalTableColumnContent[] {
  const structureValuesByColumn = [
    structureRows.map((row) => row.structureNo),
    structureRows.map((row) => formatProposalTableNumber(row.width)),
    structureRows.map((row) => formatProposalTableNumber(row.depth)),
    [
      ...structureRows.map((row) => formatProposalTableNumber(row.parkingSpaces)),
      formatProposalTableNumber(structureTotals.parkingSpaces),
    ],
    structureRows.map((row) => row.model),
    structureRows.map((row) => row.type),
    [
      ...structureRows.map((row) => formatProposalTableNumber(row.squareFeet)),
      formatProposalTableNumber(structureTotals.squareFeet),
    ],
  ];

  const finishValuesByColumn = [
    finishRows.map((row) => row.structureNo),
    finishRows.map((row) => row.roofType),
    finishRows.map((row) => row.finish),
    finishRows.map((row) => row.color),
    finishRows.map((row) => row.trim),
    finishRows.map((row) => row.angle),
    finishRows.map((row) => row.clearHeight),
  ];

  return STRUCTURES_TABLE_HEADERS.map((structuresHeader, index) => ({
    headers: [structuresHeader, FINISH_TABLE_HEADERS[index] ?? structuresHeader],
    values: [
      ...(structureValuesByColumn[index] ?? []),
      ...(finishValuesByColumn[index] ?? []),
    ],
  }));
}

export function resolveProposalTableLayoutForQuote(
  structureRows: StructureTableRow[],
  structureTotals: StructureTableTotals,
  finishRows: FinishTableRow[],
): ProposalTableLayout {
  return resolveProposalTableLayout(
    buildProposalTableColumnContent(structureRows, structureTotals, finishRows),
  );
}

export type { ProposalTableLayout };
