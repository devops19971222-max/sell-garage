export {
  estimateProposalCellTextWidthDxa,
  getProposalTableTotalWidthDxa,
  PROPOSAL_TABLE_COLUMN_WIDTHS_DXA,
  PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
  PROPOSAL_TABLE_MAX_WIDTH_DXA,
  resolveProposalTableLayout,
  type ProposalTableColumnContent,
  type ProposalTableLayout,
} from "@/server/proposals/docx-table-layout";

export {
  escapeXml,
  fillValueCellAfterLabel,
  fixProposalTableHeaderRow,
  getRowCells,
  setCellCenterAlignment,
  setCellNoWrap,
  setCellText,
  setCellTextCentered,
  setCellTextCenteredCompact,
  setRowCells,
  textNode,
} from "@/server/proposals/docx-table-cell-ops";

export {
  applyProposalTableColumnWidths,
  rebuildProposalTable,
  syncProposalTableColumnWidths,
  updateProposalTableByMarker,
} from "@/server/proposals/docx-table-builders";
