import { PROPOSAL_TABLE_DATA_FONT_HALF_POINTS } from "@/server/proposals/docx-table-layout";

export function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function textNode(value: string) {
  return `<w:t>${escapeXml(value)}</w:t>`;
}

function preserveSingleLineText(text: string) {
  return text.replace(/ /g, "\u00A0");
}

function buildCompactRun(text: string, fontHalfPoints: number) {
  return `<w:r><w:rPr><w:rFonts w:cs="Segoe UI" w:asciiTheme="minorHAnsi" w:hAnsiTheme="minorHAnsi"/><w:color w:val="242424"/><w:sz w:val="${fontHalfPoints}"/><w:szCs w:val="${fontHalfPoints}"/></w:rPr>${textNode(preserveSingleLineText(text))}</w:r>`;
}

function applyCompactCellTypography(cellXml: string, fontHalfPoints: number) {
  return cellXml
    .replace(/<w:bCs\/>/g, "")
    .replace(/<w:b\/>/g, "")
    .replace(/<w:szCs w:val="\d+"\/>/g, `<w:szCs w:val="${fontHalfPoints}"/>`)
    .replace(/<w:sz w:val="\d+"\/>/g, `<w:sz w:val="${fontHalfPoints}"/>`);
}

export function getRowCells(rowXml: string) {
  return [...rowXml.matchAll(/<w:tc[\s>][\s\S]*?<\/w:tc>/g)].map((match) => match[0]);
}

export function setRowCells(rowXml: string, cells: string[]) {
  let index = 0;

  return rowXml.replace(/<w:tc[\s>][\s\S]*?<\/w:tc>/g, () => {
    const cell = cells[index];
    index += 1;
    if (cell === undefined) {
      throw new Error("Not enough cells while rebuilding a proposal table row.");
    }
    return cell;
  });
}

export function setCellText(cellXml: string, text: string) {
  if (/<w:t[^>]*>[^<]+<\/w:t>/.test(cellXml)) {
    return cellXml.replace(/<w:t[^>]*>[^<]*<\/w:t>/, textNode(text));
  }

  const run = `<w:r>${textNode(text)}</w:r>`;
  return cellXml.replace(/<\/w:p>/, `${run}</w:p>`);
}

function buildProposalHeaderRun(text: string) {
  return `<w:r><w:rPr><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr>${textNode(text)}</w:r>`;
}

function setProposalHeaderCellText(cellXml: string, text: string) {
  const run = buildProposalHeaderRun(text);
  // Clear every existing run so split template values (e.g. date parts) cannot linger.
  const withoutRuns = cellXml.replace(/<w:r[\s>][\s\S]*?<\/w:r>/g, "");

  if (withoutRuns.includes("</w:p>")) {
    return withoutRuns.replace(/<\/w:p>/, `${run}</w:p>`);
  }

  return cellXml.replace(/<\/w:tc>/, `<w:p>${run}</w:p></w:tc>`);
}

/**
 * Fill the table cell immediately to the right of a label within the same row.
 * Use `occurrence` when the same label appears more than once (0 = first, 1 = second, …).
 */
export function fillValueCellAfterLabel(
  xml: string,
  label: string,
  value: string,
  occurrence = 0,
) {
  const needle = `>${label}<`;
  let fromIndex = 0;
  let labelIndex = -1;

  for (let i = 0; i <= occurrence; i += 1) {
    labelIndex = xml.indexOf(needle, fromIndex);
    if (labelIndex < 0) {
      return xml;
    }
    fromIndex = labelIndex + needle.length;
  }

  const rowStart = xml.lastIndexOf("<w:tr", labelIndex);
  const rowEnd = xml.indexOf("</w:tr>", labelIndex);
  if (rowStart < 0 || rowEnd < 0) {
    return xml;
  }

  const rowClose = "</w:tr>";
  const rowXml = xml.slice(rowStart, rowEnd + rowClose.length);
  const cells = getRowCells(rowXml);
  const labelCellIndex = cells.findIndex((cell) => cell.includes(needle));
  if (labelCellIndex < 0) {
    return xml;
  }

  const valueCellIndex = labelCellIndex + 1;
  if (valueCellIndex >= cells.length) {
    return xml;
  }

  const updatedCells = [...cells];
  updatedCells[valueCellIndex] = setProposalHeaderCellText(cells[valueCellIndex], value);
  const updatedRow = setRowCells(rowXml, updatedCells);

  return `${xml.slice(0, rowStart)}${updatedRow}${xml.slice(rowEnd + rowClose.length)}`;
}

export function setCellCenterAlignment(cellXml: string) {
  if (cellXml.includes('w:jc w:val="center"')) {
    return cellXml;
  }

  if (/<w:jc w:val="[^"]+"\/>/.test(cellXml)) {
    return cellXml.replace(/<w:jc w:val="[^"]+"\/>/, '<w:jc w:val="center"/>');
  }

  if (/<w:spacing[^>]*\/>/.test(cellXml)) {
    return cellXml.replace(/(<w:spacing[^>]*\/>)/, '$1<w:jc w:val="center"/>');
  }

  if (/<w:pStyle[^>]*\/>/.test(cellXml)) {
    return cellXml.replace(/(<w:pStyle[^>]*\/>)/, '$1<w:jc w:val="center"/>');
  }

  return cellXml.replace("<w:pPr>", '<w:pPr><w:jc w:val="center"/>');
}

export function setCellTextCentered(cellXml: string, text: string) {
  return setCellCenterAlignment(setCellText(cellXml, text));
}

export function setCellNoWrap(cellXml: string) {
  if (cellXml.includes("<w:noWrap")) {
    return cellXml;
  }

  if (/<w:tcPr>/.test(cellXml)) {
    return cellXml.replace("<w:tcPr>", "<w:tcPr><w:noWrap/>");
  }

  return cellXml.replace("<w:tc>", "<w:tc><w:tcPr><w:noWrap/></w:tcPr>");
}

export function setCellTextCenteredCompact(
  cellXml: string,
  text: string,
  fontHalfPoints = PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
) {
  let next = setCellCenterAlignment(cellXml);
  next = setCellNoWrap(next);
  next = applyCompactCellTypography(next, fontHalfPoints);

  const run = buildCompactRun(text, fontHalfPoints);
  if (/<w:r[\s>][\s\S]*?<\/w:r>/.test(next)) {
    return next.replace(/<w:r[\s>][\s\S]*?<\/w:r>/, run);
  }

  return next.replace(/<\/w:p>/, `${run}</w:p>`);
}

function fixProposalHeaderCellText(cellXml: string) {
  const next = setCellNoWrap(cellXml);

  return next.replace(
    /<w:t(?: xml:space="preserve")?>([^<]*)<\/w:t>/g,
    (match, text: string) => {
      if (!text.includes(" ")) {
        return match;
      }

      const preserved = text.replace(/ /g, "\u00A0");
      return `<w:t xml:space="preserve">${escapeXml(preserved)}</w:t>`;
    },
  );
}

/** Keep every column header on a single line (no wrap + non-breaking spaces). */
export function fixProposalTableHeaderRow(headerRow: string) {
  const cells = getRowCells(headerRow);
  const fixedCells = cells.map(fixProposalHeaderCellText);
  return setRowCells(headerRow, fixedCells);
}
