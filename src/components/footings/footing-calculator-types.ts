export type FootingEquipmentSection = {
  equipmentProduct: string;
  category: string;
  totalHours: number;
  billableDays: number;
  unitCount: number;
  totalCostUsd: number;
  lineItems: Array<{
    description: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
  }>;
};

export type FootingResult = {
  footingDerived: {
    parkingSpaces: number;
    totalColumns: number;
    anchorBolts: number;
    footingPlates: number;
    helixColumns: number;
  };
  lineItems: Array<{
    component: string;
    materialKey: string;
    quantity: number;
    lengthPerUnit: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
    priceFound: boolean;
  }>;
  laborLineItems: Array<{
    component: string;
    materialKey: string;
    quantity: number;
    lengthPerUnit: number;
    unit: string;
    unitPrice: number;
    lineTotal: number;
    priceFound: boolean;
  }>;
  equipmentSections: FootingEquipmentSection[];
  materialTotalUsd: number;
  laborTotalUsd: number;
  equipmentTotalUsd: number;
  workingDays: number;
  footingsTotalUsd: number;
};

export function formatCount(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export function flattenEquipmentLineItems(sections: FootingEquipmentSection[]) {
  return sections.flatMap((section) =>
    section.lineItems.map((item) => ({
      description: item.description,
      unitCount: section.unitCount,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      priceFound: item.unitPrice > 0,
    })),
  );
}
