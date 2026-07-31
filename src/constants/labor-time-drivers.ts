export type LaborTimeDriver = {
  itemKey: string;
  inputField: string;
  label: string;
};

export const LABOR_ROW_LABEL_MAP: Record<string, LaborTimeDriver> = {
  PerColumn: { itemKey: "columns", inputField: "totalColumns", label: "PerColumn" },
  PerBeam: { itemKey: "beams", inputField: "totalBeams", label: "PerBeam" },
  PerPurlin: { itemKey: "purlins", inputField: "totalPurlins", label: "PerPurlin" },
  PerSPurlin: { itemKey: "s_purlins", inputField: "totalSPurlins", label: "PerSPurlin" },
  PerSupporTube: { itemKey: "support_tubes", inputField: "totalSupportTubes", label: "PerSupporTube" },
  PerSupportTube: { itemKey: "support_tubes", inputField: "totalSupportTubes", label: "PerSupportTube" },
};

export const LABOR_TIME_ITEM_KEYS = [
  "columns",
  "beams",
  "purlins",
  "s_purlins",
  "support_tubes",
] as const;

export type LaborQuantityInput = {
  totalColumns: number;
  totalBeams: number;
  totalPurlins: number;
  totalSPurlins: number;
  totalSupportTubes: number;
};

export const LABOR_HOUR_DISPLAY_LABELS: Record<string, string> = {
  columns: "Total Column Hours",
  beams: "Total Beam Hours",
  purlins: "Total Purlin Hours",
  s_purlins: "Total S Purlin Hours",
  support_tubes: "Total Support Tube Hours",
};
