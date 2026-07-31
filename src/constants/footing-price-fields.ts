import type { AdminField } from "@/domain/admin-field";

export const FOOTING_TYPES = [
  "Inserted",
  "AnchorBolts",
  "Spread Footing",
  "HelixPile",
] as const;

/** Customer-facing footing options (includes zero-cost "No Footing"). */
export const QUOTE_FOOTING_TYPES = ["No Footing", ...FOOTING_TYPES] as const;

export const DEFAULT_QUOTE_FOOTING_TYPE = "No Footing" as const;

export type QuoteFootingType = (typeof QUOTE_FOOTING_TYPES)[number];

export const FOOTING_PRODUCT_CODES = ["Vetro", "Carson", "Luise", "*"] as const;

export const FOOTING_STRUCTURE_TYPES = [
  "Full-cantilever",
  "Semi-cantilever",
  "T-span",
  "*",
] as const;

export const FOOTING_MATERIALS = [
  "ReBarCage",
  "Concrete",
  "AnchorBolt",
  "HelixPile",
  "ConcreteDelivery",
  "ConcreteService",
  "SpreadFooting",
  "FootingPlate",
  "BasePlate",
] as const;

export const FOOTING_MEASURES = ["LF", "SQFT", "QTY"] as const;

export const footingPriceFields: AdminField[] = [
  {
    key: "footingType",
    label: "Footing type",
    type: "select",
    options: ["*", ...FOOTING_TYPES],
    allowAddNew: true,
  },
  {
    key: "productCode",
    label: "Product",
    type: "select",
    options: [...FOOTING_PRODUCT_CODES],
    allowAddNew: true,
  },
  {
    key: "structureType",
    label: "Structure type",
    type: "select",
    options: [...FOOTING_STRUCTURE_TYPES],
    allowAddNew: true,
  },
  {
    key: "material",
    label: "Material",
    type: "select",
    options: [...FOOTING_MATERIALS],
    allowAddNew: true,
  },
  {
    key: "structure",
    label: "Structure code",
    type: "text",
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
    options: [...FOOTING_MEASURES],
    allowAddNew: true,
  },
];
