import { MATERIAL_PRODUCT_CODES, MATERIAL_STRUCTURE_TYPES } from "@/constants/material-price-fields";

export type AcceptedProductBreakdownSlice = {
  id: string;
  productCode: (typeof MATERIAL_PRODUCT_CODES)[number];
  structureType: (typeof MATERIAL_STRUCTURE_TYPES)[number];
  label: string;
  count: number;
  color: string;
};

const STRUCTURE_SHORT_LABELS: Record<(typeof MATERIAL_STRUCTURE_TYPES)[number], string> = {
  "Full-cantilever": "Full",
  "Semi-cantilever": "Semi",
  "T-span": "T-span",
};

const SLICE_COLORS: Record<string, string> = {
  "Carson|Full-cantilever": "#f97316",
  "Carson|Semi-cantilever": "#fb923c",
  "Carson|T-span": "#fdba74",
  "Vetro|Full-cantilever": "#38bdf8",
  "Vetro|Semi-cantilever": "#60a5fa",
  "Vetro|T-span": "#93c5fd",
  "Luise|Full-cantilever": "#a78bfa",
  "Luise|Semi-cantilever": "#c4b5fd",
  "Luise|T-span": "#ddd6fe",
};

export const ACCEPTED_PRODUCT_SLICE_DEFS = MATERIAL_PRODUCT_CODES.flatMap((productCode) =>
  MATERIAL_STRUCTURE_TYPES.map((structureType) => ({
    id: `${productCode}|${structureType}`,
    productCode,
    structureType,
    label: `${productCode} · ${STRUCTURE_SHORT_LABELS[structureType]}`,
    color: SLICE_COLORS[`${productCode}|${structureType}`] ?? "#94a3b8",
  })),
);

type BuildingLike = {
  productCode: string;
  structureType: string;
};

type AcceptedQuoteLike = BuildingLike & {
  buildings: BuildingLike[];
};

function normalizeKey(productCode: string, structureType: string) {
  return `${productCode}|${structureType}`;
}

export function buildAcceptedProductBreakdown(
  acceptedQuotes: AcceptedQuoteLike[],
): AcceptedProductBreakdownSlice[] {
  const counts = new Map<string, number>();
  for (const def of ACCEPTED_PRODUCT_SLICE_DEFS) {
    counts.set(def.id, 0);
  }

  for (const quote of acceptedQuotes) {
    const buildings = quote.buildings.length > 0 ? quote.buildings : [quote];
    for (const building of buildings) {
      const key = normalizeKey(building.productCode, building.structureType);
      if (!counts.has(key)) continue;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return ACCEPTED_PRODUCT_SLICE_DEFS.map((def) => ({
    ...def,
    count: counts.get(def.id) ?? 0,
  }));
}

export function acceptedProductBreakdownTotal(slices: AcceptedProductBreakdownSlice[]) {
  return slices.reduce((sum, slice) => sum + slice.count, 0);
}
