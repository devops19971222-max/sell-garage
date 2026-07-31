import {
  applyProposalTableColumnWidths,
  PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
  fixProposalTableHeaderRow,
  getRowCells,
  rebuildProposalTable,
  setCellTextCenteredCompact,
  setRowCells,
} from "@/server/proposals/docx-table-cells";
import type { ProposalTableLayout } from "@/server/proposals/proposal-table-layout";
import type { FinishTableRow } from "@/server/proposals/quote-finish-table";

function fillFinishDataRow(templateRow: string, row: FinishTableRow, dataFontHalfPoints: number) {
  const cells = getRowCells(templateRow);
  const values = [
    row.structureNo,
    row.roofType,
    row.finish,
    row.color,
    row.trim,
    row.angle,
    row.clearHeight,
  ];

  if (cells.length < values.length) {
    throw new Error("Proposal finish table template row has fewer cells than expected.");
  }

  const filledCells = values.map((value, index) =>
    setCellTextCenteredCompact(cells[index], value, dataFontHalfPoints),
  );
  return setRowCells(templateRow, filledCells);
}

export function applyFinishTableToDocumentXml(
  xml: string,
  rows: FinishTableRow[],
  layout?: ProposalTableLayout,
) {
  const dataFontHalfPoints = layout?.dataFontHalfPoints ?? PROPOSAL_TABLE_DATA_FONT_HALF_POINTS;
  const columnWidths = layout?.columnWidths;

  return rebuildProposalTable(xml, "Roof Type", (table, tableRows) => {
    if (tableRows.length < 2) {
      throw new Error("Proposal finish table must include header and data rows.");
    }

    const firstRowIndex = table.indexOf("<w:tr");
    const prefix = table.slice(0, firstRowIndex);
    const headerRow = fixProposalTableHeaderRow(tableRows[0]);
    const dataTemplateRow = tableRows[1];
    const dataRows = rows.map((row) => fillFinishDataRow(dataTemplateRow, row, dataFontHalfPoints));

    return applyProposalTableColumnWidths(`${prefix}${headerRow}${dataRows.join("")}</w:tbl>`, columnWidths);
  });
}
