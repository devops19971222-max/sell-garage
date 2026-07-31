export const MATERIAL_QUANTITY_DRIVERS = [
  "column",
  "purlinBay",
  "purlin",
  "sPurlin",
] as const;

export type MaterialQuantityDriver = (typeof MATERIAL_QUANTITY_DRIVERS)[number];

export const MATERIAL_QUANTITY_DRIVER_LABELS: Record<MaterialQuantityDriver, string> = {
  column: "Per column",
  purlinBay: "Per purlin bay (columns − 1)",
  purlin: "Per purlin",
  sPurlin: "Per S purlin",
};

export const MATERIAL_QUANTITY_DRIVER_HELP: Record<MaterialQuantityDriver, string> = {
  column: "qty × total columns",
  purlinBay: "qty × roundup(columns − 1)",
  purlin: "qty × total purlins",
  sPurlin: "qty × total S purlins",
};
