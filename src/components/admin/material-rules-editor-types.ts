export type MaterialConfig = {
  columnLength: number;
  fullCantileverBeamLength: number;
  semiCantileverBeamLength: number;
  tSpanBeamLength: number;
  purlinLength: number;
  sPurlinLength: number;
  tSpanPurlinsPerBeam: number;
  cantileverPurlinsPerBeam: number;
  fieldBoltsPerPurlin: number;
  fabricationChargePercent: number;
};

export type QuantityRuleRow = {
  component: string;
  quantity: number;
  perComponent: string;
  sortOrder: number;
};

export type MaterialConfigField = {
  key: keyof MaterialConfig;
  label: string;
  step?: string;
};

export const MATERIAL_RULES_CONFIG_FIELDS: MaterialConfigField[] = [
  { key: "cantileverPurlinsPerBeam", label: "Purlins per bay (Full / Semi)", step: "1" },
  { key: "tSpanPurlinsPerBeam", label: "Purlins per bay (T-span)", step: "1" },
  { key: "columnLength", label: "Column length (ft)", step: "0.1" },
  { key: "fullCantileverBeamLength", label: "Full-cantilever beam length (ft)", step: "0.1" },
  { key: "semiCantileverBeamLength", label: "Semi-cantilever beam length (ft)", step: "0.1" },
  { key: "tSpanBeamLength", label: "T-span beam length (ft)", step: "0.1" },
  { key: "purlinLength", label: "Purlin length (ft)", step: "0.1" },
  { key: "sPurlinLength", label: "S purlin length (ft)", step: "0.1" },
];

export function toRuleRows(data: QuantityRuleRow[]): QuantityRuleRow[] {
  return [...data].sort((left, right) => left.sortOrder - right.sortOrder);
}
