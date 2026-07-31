/** Word font size in half-points (12 = 6pt). Data rows use a smaller size so up to 15 buildings fit. */
export const PROPOSAL_TABLE_DATA_FONT_HALF_POINTS = 13;

/** Total table width from NEXTSPAN_Template.docx — tables must not exceed this. */
export const PROPOSAL_TABLE_MAX_WIDTH_DXA = 10700;

/**
 * Shared column widths (dxa) for structures + finish tables so columns align vertically.
 * Equal-width template defaults; redistributed at runtime within PROPOSAL_TABLE_MAX_WIDTH_DXA.
 * Indices: Structure No. | Width/Roof | Depth/Finish | Parking/Color | Model/Trim | Type/Angle | SqFt/Height
 */
export const PROPOSAL_TABLE_COLUMN_WIDTHS_DXA = [
  1528, 1528, 1528, 1529, 1529, 1529, 1529,
] as const;

/** Absolute minimum column widths so short values (NA, T-span) still fit. */
const PROPOSAL_TABLE_FLOOR_WIDTHS_DXA = [1100, 800, 800, 1200, 800, 720, 1000] as const;

/** Horizontal cell padding from NEXTSPAN_Template.docx (left + right). */
const PROPOSAL_CELL_HORIZONTAL_PADDING_DXA = 216;

const PROPOSAL_TABLE_DATA_FONT_OPTIONS_HALF_POINTS = [13, 12, 11] as const;

export type ProposalTableColumnContent = {
  headers: readonly string[];
  values: readonly string[];
};

export type ProposalTableLayout = {
  columnWidths: number[];
  dataFontHalfPoints: number;
};

function dataCharWidthDxa(fontHalfPoints: number) {
  return Math.round(fontHalfPoints * 6.2);
}

function headerCharWidthDxa() {
  return 96;
}

export function estimateProposalCellTextWidthDxa(
  text: string,
  isHeader: boolean,
  fontHalfPoints = PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
) {
  const charWidth = isHeader ? headerCharWidthDxa() : dataCharWidthDxa(fontHalfPoints);
  return Math.ceil(text.length * charWidth) + PROPOSAL_CELL_HORIZONTAL_PADDING_DXA;
}

function computeColumnContentNeeds(
  columns: readonly ProposalTableColumnContent[],
  fontHalfPoints: number,
) {
  return columns.map((column) => {
    const headerNeed = Math.max(
      ...column.headers.map((header) => estimateProposalCellTextWidthDxa(header, true, fontHalfPoints)),
    );
    const valueNeed =
      column.values.length > 0
        ? Math.max(
            ...column.values.map((value) =>
              estimateProposalCellTextWidthDxa(value, false, fontHalfPoints),
            ),
          )
        : 0;

    return Math.max(headerNeed, valueNeed);
  });
}

function sumWidths(widths: readonly number[]) {
  return widths.reduce((total, width) => total + width, 0);
}

function fitColumnWidthsToBudget(
  contentNeeds: readonly number[],
  maxTotal: number,
  floors: readonly number[] = PROPOSAL_TABLE_FLOOR_WIDTHS_DXA,
) {
  if (contentNeeds.length !== floors.length) {
    throw new Error("Proposal table column count mismatch while fitting widths.");
  }

  let widths = contentNeeds.map((need, index) => Math.max(floors[index] ?? 800, need));
  const total = sumWidths(widths);

  if (total <= maxTotal) {
    const slack = maxTotal - total;
    if (slack > 0) {
      const weights = widths.map((width, index) =>
        Math.max(1, contentNeeds[index] - (floors[index] ?? 800)),
      );
      const weightTotal = sumWidths(weights);
      widths = widths.map((width, index) => width + Math.floor((slack * weights[index]) / weightTotal));

      let remainder = maxTotal - sumWidths(widths);
      for (let index = 0; remainder > 0; index = (index + 1) % widths.length) {
        widths[index] += 1;
        remainder -= 1;
      }
    }

    return widths;
  }

  widths = [...widths];
  let excess = total - maxTotal;
  const adjustable = widths.map((width, index) => width - (floors[index] ?? 800));

  while (excess > 0) {
    const adjustableTotal = sumWidths(adjustable.filter((value) => value > 0));
    if (adjustableTotal <= 0) {
      break;
    }

    for (let index = 0; index < widths.length && excess > 0; index += 1) {
      if (adjustable[index] <= 0) {
        continue;
      }

      const reduction = Math.min(
        adjustable[index],
        Math.max(1, Math.round((adjustable[index] / adjustableTotal) * excess)),
      );
      widths[index] -= reduction;
      adjustable[index] -= reduction;
      excess -= reduction;
    }
  }

  return widths;
}

export function resolveProposalTableLayout(
  columns: readonly ProposalTableColumnContent[],
  maxTotal: number = PROPOSAL_TABLE_MAX_WIDTH_DXA,
): ProposalTableLayout {
  if (columns.length !== PROPOSAL_TABLE_COLUMN_WIDTHS_DXA.length) {
    throw new Error(`Expected ${PROPOSAL_TABLE_COLUMN_WIDTHS_DXA.length} proposal table columns.`);
  }

  for (const fontHalfPoints of PROPOSAL_TABLE_DATA_FONT_OPTIONS_HALF_POINTS) {
    const contentNeeds = computeColumnContentNeeds(columns, fontHalfPoints);
    const columnWidths = fitColumnWidthsToBudget(contentNeeds, maxTotal);
    const fits = columnWidths.every((width, index) => width + 2 >= contentNeeds[index]);

    if (fits) {
      return { columnWidths, dataFontHalfPoints: fontHalfPoints };
    }
  }

  const contentNeeds = computeColumnContentNeeds(
    columns,
    PROPOSAL_TABLE_DATA_FONT_OPTIONS_HALF_POINTS.at(-1) ?? PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
  );

  return {
    columnWidths: fitColumnWidthsToBudget(contentNeeds, maxTotal),
    dataFontHalfPoints: PROPOSAL_TABLE_DATA_FONT_OPTIONS_HALF_POINTS.at(-1) ?? PROPOSAL_TABLE_DATA_FONT_HALF_POINTS,
  };
}

export function getProposalTableTotalWidthDxa(widths: readonly number[] = PROPOSAL_TABLE_COLUMN_WIDTHS_DXA) {
  return widths.reduce((sum, width) => sum + width, 0);
}
