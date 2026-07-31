import {
  PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
  applyProposalTableColumnWidths,
  fixProposalTableHeaderRow,
  getRowCells,
  rebuildProposalTable,
  setCellTextCenteredCompact,
  setRowCells,
} from "@/server/proposals/docx-table-cells";
import { formatProposalTableNumber } from "@/server/proposals/proposal-table-layout";
import type { ProposalTableLayout } from "@/server/proposals/proposal-table-layout";
import type { StructureTableRow, StructureTableTotals } from "@/server/proposals/quote-structure-table";

function fillDataRow(templateRow: string, row: StructureTableRow, dataFontHalfPoints: number) {
  const cells = getRowCells(templateRow);
  const values = [
    row.structureNo,
    formatProposalTableNumber(row.width),
    formatProposalTableNumber(row.depth),
    formatProposalTableNumber(row.parkingSpaces),
    row.model,
    row.type,
    formatProposalTableNumber(row.squareFeet),
  ];

  if (cells.length < values.length) {
    throw new Error("Proposal structures table template row has fewer cells than expected.");
  }

  const filledCells = values.map((value, index) =>
    setCellTextCenteredCompact(cells[index], value, dataFontHalfPoints),
  );
  return setRowCells(templateRow, filledCells);
}

function fillTotalRow(templateRow: string, totals: StructureTableTotals, dataFontHalfPoints: number) {
  const cells = getRowCells(templateRow);

  if (cells.length < 7) {
    throw new Error("Proposal structures table total row has fewer cells than expected.");
  }

  cells[3] = setCellTextCenteredCompact(
    cells[3],
    formatProposalTableNumber(totals.parkingSpaces),
    dataFontHalfPoints,
  );
  cells[6] = setCellTextCenteredCompact(
    cells[6],
    formatProposalTableNumber(totals.squareFeet),
    dataFontHalfPoints,
  );
  return setRowCells(templateRow, cells);
}

export function applyStructuresTableToDocumentXml(
  xml: string,
  rows: StructureTableRow[],
  totals: StructureTableTotals,
  layout?: ProposalTableLayout,
) {
  const dataFontHalfPoints = layout?.dataFontHalfPoints;
  const columnWidths = layout?.columnWidths;

  return rebuildProposalTable(xml, "Structure No.", (table, tableRows) => {
    if (tableRows.length < 3) {
      throw new Error("Proposal template structures table must include header, data, and total rows.");
    }

    const firstRowIndex = table.indexOf("<w:tr");
    const prefix = table.slice(0, firstRowIndex);
    const headerRow = fixProposalTableHeaderRow(tableRows[0]);
    const dataTemplateRow = tableRows[1];
    const totalRowTemplate = tableRows[tableRows.length - 1];
    const dataRows = rows.map((row) =>
      fillDataRow(dataTemplateRow, row, dataFontHalfPoints ?? PROPOSAL_TABLE_DATA_FONT_HALF_POINTS),
    );
    const totalRow = fillTotalRow(
      totalRowTemplate,
      totals,
      dataFontHalfPoints ?? PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
    );

    return applyProposalTableColumnWidths(
      `${prefix}${headerRow}${dataRows.join("")}${totalRow}</w:tbl>`,
      columnWidths,
    );
  });
}
