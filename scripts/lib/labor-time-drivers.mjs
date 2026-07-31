/** Maps Full_BOM labor row labels (col 6) to item keys and quantity fields. */
export const LABOR_ROW_LABEL_MAP = {
  PerColumn: { itemKey: "columns", inputField: "totalColumns", label: "PerColumn" },
  PerBeam: { itemKey: "beams", inputField: "totalBeams", label: "PerBeam" },
  PerPurlin: { itemKey: "purlins", inputField: "totalPurlins", label: "PerPurlin" },
  PerSPurlin: { itemKey: "s_purlins", inputField: "totalSPurlins", label: "PerSPurlin" },
  PerSupporTube: { itemKey: "support_tubes", inputField: "totalSupportTubes", label: "PerSupporTube" },
  PerSupportTube: { itemKey: "support_tubes", inputField: "totalSupportTubes", label: "PerSupportTube" },
};

export function resolveLaborRow(label) {
  const text = String(label ?? "").trim();
  if (!text.startsWith("Per")) return null;
  return LABOR_ROW_LABEL_MAP[text] ?? null;
}

export function parseLaborRowsInBlock(scanRow) {
  const label = scanRow[6];
  const hoursPerUnit = scanRow[8];
  if (hoursPerUnit === null || hoursPerUnit === undefined || hoursPerUnit === "") return null;

  const resolved = resolveLaborRow(label);
  if (!resolved) return null;

  return {
    ...resolved,
    hoursPerUnit: Number(String(hoursPerUnit).replace(/[$,\s]/g, "")),
  };
}
