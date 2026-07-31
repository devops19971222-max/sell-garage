import {
  getProposalTableTotalWidthDxa,
  PROPOSAL_TABLE_COLUMN_WIDTHS_DXA,
} from "@/server/proposals/docx-table-layout";

export function applyProposalTableColumnWidths(
  tableXml: string,
  widths: readonly number[] = PROPOSAL_TABLE_COLUMN_WIDTHS_DXA,
) {
  const totalWidth = getProposalTableTotalWidthDxa(widths);

  let next = tableXml.replace(
    /<w:tblGrid>[\s\S]*?<\/w:tblGrid>/,
    `<w:tblGrid>${widths.map((width) => `<w:gridCol w:w="${width}"/>`).join("")}</w:tblGrid>`,
  );

  if (/<w:tblW w:w="\d+" w:type="dxa"\/>/.test(next)) {
    next = next.replace(
      /<w:tblW w:w="\d+" w:type="dxa"\/>/,
      `<w:tblW w:w="${totalWidth}" w:type="dxa"/>`,
    );
  } else if (/<w:tblW w:w="0" w:type="auto"\/>/.test(next)) {
    next = next.replace(
      /<w:tblW w:w="0" w:type="auto"\/>/,
      `<w:tblW w:w="${totalWidth}" w:type="dxa"/>`,
    );
  }

  next = next.replace(/<w:tblLayout w:type="autofit"\/>/, '<w:tblLayout w:type="fixed"/>');

  let cellIndex = 0;
  next = next.replace(/<w:tcW w:w="\d+"(\s+w:type="dxa")?\/>/g, () => {
    const width = widths[cellIndex % widths.length];
    cellIndex += 1;
    return `<w:tcW w:w="${width}" w:type="dxa"/>`;
  });

  return next;
}

export function updateProposalTableByMarker(
  xml: string,
  marker: string,
  transform: (tableXml: string) => string,
) {
  const markerIndex = xml.indexOf(marker);

  if (markerIndex < 0) {
    throw new Error(`Proposal template is missing the "${marker}" table.`);
  }

  const tableStart = xml.lastIndexOf("<w:tbl>", markerIndex);
  const tableEnd = xml.indexOf("</w:tbl>", markerIndex);

  if (tableStart < 0 || tableEnd < 0) {
    throw new Error(`Proposal template table for "${marker}" could not be located.`);
  }

  const table = xml.slice(tableStart, tableEnd + "</w:tbl>".length);
  const rebuiltTable = transform(table);

  return `${xml.slice(0, tableStart)}${rebuiltTable}${xml.slice(tableEnd + "</w:tbl>".length)}`;
}

export function syncProposalTableColumnWidths(
  xml: string,
  widths: readonly number[] = PROPOSAL_TABLE_COLUMN_WIDTHS_DXA,
) {
  let next = updateProposalTableByMarker(xml, "Structure No.", (table) =>
    applyProposalTableColumnWidths(table, widths),
  );
  next = updateProposalTableByMarker(next, "Roof Type", (table) =>
    applyProposalTableColumnWidths(table, widths),
  );
  return next;
}

export function rebuildProposalTable(
  xml: string,
  marker: string,
  buildTable: (table: string, tableRows: string[]) => string,
) {
  const markerIndex = xml.indexOf(marker);

  if (markerIndex < 0) {
    throw new Error(`Proposal template is missing the "${marker}" table.`);
  }

  const tableStart = xml.lastIndexOf("<w:tbl>", markerIndex);
  const tableEnd = xml.indexOf("</w:tbl>", markerIndex);

  if (tableStart < 0 || tableEnd < 0) {
    throw new Error(`Proposal template table for "${marker}" could not be located.`);
  }

  const table = xml.slice(tableStart, tableEnd + "</w:tbl>".length);
  const tableRows = [...table.matchAll(/<w:tr[\s>][\s\S]*?<\/w:tr>/g)].map((match) => match[0]);
  const rebuiltTable = buildTable(table, tableRows);

  return `${xml.slice(0, tableStart)}${rebuiltTable}${xml.slice(tableEnd + "</w:tbl>".length)}`;
}
