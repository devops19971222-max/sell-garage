import type { AdminField } from "@/domain/admin-field";

export const MATERIAL_PRODUCT_CODES = ["Carson", "Vetro", "Luise"] as const;

export const MATERIAL_STRUCTURE_TYPES = [
  "Full-cantilever",
  "Semi-cantilever",
  "T-span",
] as const;

export const MATERIAL_COMPONENTS = [
  "Column",
  "Beam",
  "Purlin",
  "Spurlin",
  "SPurlin ",
  "Anchor Bolt",
  "Field Bolt",
  "Sbracket",
  "Plate",
  "Plates",
  "PlateFastener",
  "PlateFasteners",
  "PurlinFasteners",
  "SpurlinFasteners",
  "BeamFastener",
  "SupportTube",
  "ConnectionArm",
  "ConnectionFastener",
] as const;

export const MATERIAL_STRUCTURES = [
  "LG16X8",
  "LG13",
  "S16X10",
  "W12X22",
  "W12x40",
  "CS01",
  "2W12X22",
  "SQ8X4",
  'PL1/4"X3"',
  "FT2L",
  "FT2LA",
] as const;

export const MATERIAL_MEASURES = ["LF", "QT"] as const;

export const materialPriceFields: AdminField[] = [
  {
    key: "productCode",
    label: "Product code",
    type: "select",
    options: [...MATERIAL_PRODUCT_CODES],
    allowAddNew: true,
  },
  {
    key: "type",
    label: "Type",
    type: "select",
    options: [...MATERIAL_STRUCTURE_TYPES],
    allowAddNew: true,
  },
  {
    key: "material",
    label: "Material",
    type: "select",
    options: [...MATERIAL_COMPONENTS],
    allowAddNew: true,
  },
  {
    key: "structure",
    label: "Structure",
    type: "select",
    options: [...MATERIAL_STRUCTURES],
    allowAddNew: true,
  },
  {
    key: "priceUsd",
    label: "Price ($)",
    type: "number",
  },
  {
    key: "weightLf",
    label: "Weight / LF",
    type: "number",
    required: false,
  },
  {
    key: "measure",
    label: "Measure",
    type: "select",
    options: [...MATERIAL_MEASURES],
    allowAddNew: true,
  },
];
