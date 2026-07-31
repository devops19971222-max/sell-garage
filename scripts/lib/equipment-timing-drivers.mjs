export const EQUIPMENT_PRODUCT_MAP = {
  ScissorLift: "Scissor Lift",
  TeleHandler: "TeleHandler",
};

export const EQUIPMENT_DRIVER_INPUT_FIELDS = {
  PerColumn: "totalColumns",
  PerBeam: "totalBeams",
  PerPurlin: "totalPurlins",
  PerSPurlin: "totalSPurlins",
  PerSTube: "totalSupportTubes",
  PerSupporTube: "totalSupportTubes",
  PerSupportTube: "totalSupportTubes",
};

const INPUT_FIELD_ITEM_BASE = {
  totalColumns: "columns",
  totalBeams: "beams",
  totalPurlins: "purlins",
  totalSPurlins: "s_purlins",
  totalSupportTubes: "support_tubes",
};

function equipmentSlug(equipmentProduct) {
  if (equipmentProduct === "Scissor Lift" || equipmentProduct === "Scisor Lift") return "scissor";
  if (equipmentProduct === "TeleHandler") return "telehandler";
  return equipmentProduct.toLowerCase().replace(/\s+/g, "_");
}

export function resolveEquipmentTimingRow(scanRow) {
  const equipment = scanRow[10];
  const hoursRaw = scanRow[12];
  const driver = scanRow[13];
  if (!equipment || hoursRaw === null || hoursRaw === undefined || hoursRaw === "" || !driver) {
    return null;
  }

  const inputField = EQUIPMENT_DRIVER_INPUT_FIELDS[String(driver).trim()];
  if (!inputField) return null;

  const equipmentProduct = EQUIPMENT_PRODUCT_MAP[equipment] ?? equipment;
  const itemBase = INPUT_FIELD_ITEM_BASE[inputField] ?? inputField.replace(/^total/, "");
  const itemKey = `${itemBase}_${equipmentSlug(equipmentProduct)}`;
  const hoursPerUnit = Number(String(hoursRaw).replace(/[$,\s]/g, ""));

  if (Number.isNaN(hoursPerUnit)) return null;

  return {
    itemKey,
    inputField,
    equipmentProduct,
    hoursPerUnit,
  };
}
