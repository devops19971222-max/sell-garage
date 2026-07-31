export interface BuildingQuoteInput {
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  solarOrNonSolar?: string;
  solarPanelSelected?: string;
  solarPanelWidthIn?: number;
  solarPanelLengthIn?: number;
  prevailingWage: boolean;
  footingType: string;
  spreadFootingDepth?: number;
  finish?: string;
  color?: string | null;
  trim?: string;
  angleDegrees?: number | null;
  clearHeightFt?: number;
}

export interface QuoteInput extends BuildingQuoteInput {
  projectName?: string;
  streetName?: string;
  exteriorNumber?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  customerName?: string;
  customerCompany?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerZipCode?: string;
  customerInteriorNumber?: string;
  telephone?: string;
  email?: string;
}

export interface CreateQuoteInput {
  projectName?: string;
  streetName?: string;
  exteriorNumber?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  deliveryReference?: string;
  deliveryOther?: string;
  deliveredOnSite?: boolean;
  installedOnSite?: boolean;
  customerName?: string;
  customerCompany?: string;
  customerAddress?: string;
  customerCity?: string;
  customerState?: string;
  customerZipCode?: string;
  customerInteriorNumber?: string;
  telephone?: string;
  email?: string;
  buildings: BuildingQuoteInput[];
}

export interface QuoteLineItemResult {
  category: string;
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  lineTotal: number;
}

export interface QuoteCalculationResult {
  productCode: string;
  structureType: string;
  totalSqFt: number;
  columnCount: number;
  materialTotalUsd: number;
  laborTotalUsd: number;
  footingsTotalUsd: number;
  equipmentTotalUsd: number;
  subtotalUsd: number;
  marginPercent: number;
  sellingPriceUsd: number;
  lineItems: QuoteLineItemResult[];
}

export interface MultiBuildingQuoteCalculationResult {
  buildings: QuoteCalculationResult[];
  aggregate: QuoteCalculationResult;
}
