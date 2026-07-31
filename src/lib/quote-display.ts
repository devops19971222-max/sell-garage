import { formatUsPhoneForDisplay } from "@/lib/format-us-contact";

type QuoteContactFields = {
  exteriorNumber?: string | null;
  streetName?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  customerName?: string | null;
  customerCompany?: string | null;
  customerAddress?: string | null;
  customerCity?: string | null;
  customerState?: string | null;
  customerZipCode?: string | null;
  customerInteriorNumber?: string | null;
  telephone?: string | null;
  email?: string | null;
};

export type QuoteBuildingSummarySource = {
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  buildings: Array<{
    label: string;
    productCode: string;
    structureType: string;
    parkingSpaces: number;
  }>;
};

function nonEmpty(value?: string | null): value is string {
  return Boolean(value?.trim());
}

export function displayValue(value?: string | null, empty = "—") {
  const trimmed = value?.trim();
  return trimmed ? trimmed : empty;
}

export function formatBuildingSummary(
  quote: QuoteBuildingSummarySource,
  style: "admin" | "portal" = "admin",
) {
  const buildingCount = quote.buildings.length;
  if (buildingCount === 0) {
    return `${quote.productCode} · ${quote.structureType}`;
  }
  if (buildingCount === 1) {
    const building = quote.buildings[0];
    if (style === "portal") {
      return `${building.productCode} · ${building.structureType} · ${building.parkingSpaces} spaces`;
    }
    return `Building ${building.label}: ${building.productCode} · ${building.structureType}`;
  }
  return `${buildingCount} buildings · ${quote.parkingSpaces} total parking spaces`;
}

export function formatQuoteTelephone(value?: string | null) {
  const formatted = formatUsPhoneForDisplay(value);
  return formatted || null;
}

export function formatQuoteSiteAddressLines(quote: QuoteContactFields): string[] | null {
  const streetLine = [quote.exteriorNumber, quote.streetName].filter(nonEmpty).join(" ");
  const cityState = [quote.city, quote.state].filter(nonEmpty).join(", ");
  const cityLine = [cityState, quote.zipCode].filter(nonEmpty).join(" ");
  const lines = [streetLine, cityLine].filter(nonEmpty);
  return lines.length > 0 ? lines : null;
}

export function formatQuoteCustomerLines(quote: QuoteContactFields): string[] | null {
  const addressLine = quote.customerAddress?.trim();
  const cityState = [quote.customerCity, quote.customerState].filter(nonEmpty).join(", ");
  const cityLine = [cityState, quote.customerZipCode].filter(nonEmpty).join(" ");
  const lines = [
    quote.customerName,
    quote.customerCompany,
    addressLine,
    cityLine,
    quote.customerInteriorNumber,
    formatQuoteTelephone(quote.telephone),
    quote.email,
  ].filter(nonEmpty);
  return lines.length > 0 ? lines : null;
}
