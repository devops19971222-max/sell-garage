import { formatCurrency } from "@/lib/format-currency";
import { formatUsPhoneForDisplay } from "@/lib/format-us-contact";
import type { ProposalBuilding } from "@/server/proposals/quote-structure-table";

export type QuoteForProposal = {
  reference: string;
  projectName?: string | null;
  streetName?: string | null;
  exteriorNumber?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  deliveryReference?: string | null;
  deliveryOther?: string | null;
  customerName?: string | null;
  customerCompany?: string | null;
  customerAddress?: string | null;
  customerCity?: string | null;
  customerState?: string | null;
  customerZipCode?: string | null;
  customerInteriorNumber?: string | null;
  telephone?: string | null;
  email?: string | null;
  sellingPriceUsd?: { toString(): string } | number | null;
  createdAt: Date;
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  solarOrNonSolar?: string | null;
  buildings?: ProposalBuilding[];
};

const EMPTY_MARKER = "—";

function displayValue(value?: string | null, fallback = EMPTY_MARKER) {
  const trimmed = value?.trim();
  return trimmed || fallback;
}

function formatTotalPrice(value?: { toString(): string } | number | null) {
  if (value === null || value === undefined) {
    return "—";
  }

  const amount = typeof value === "number" ? value : Number(value.toString());
  if (!Number.isFinite(amount)) {
    return "—";
  }

  return formatCurrency(amount);
}

function formatQuoteDate(date: Date | string | null | undefined) {
  const parsed =
    date instanceof Date
      ? date
      : typeof date === "string" || typeof date === "number"
        ? new Date(date)
        : null;

  if (!parsed || Number.isNaN(parsed.getTime())) {
    return "";
  }

  // Calendar date of quote creation (not generation/"today").
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function buildProjectName(quote: QuoteForProposal) {
  const projectName = quote.projectName?.trim();
  if (projectName) {
    return projectName;
  }

  const city = quote.city?.trim();
  const state = quote.state?.trim();
  if (city && state) {
    return `${city}, ${state}`;
  }
  return city || state || quote.reference;
}

export function buildQuoteProposalReplacements(quote: QuoteForProposal) {
  const customerInteriorNumber = displayValue(quote.customerInteriorNumber, "NA");

  return {
    proposalEstimateNo: quote.reference,
    projectName: buildProjectName(quote),
    quoteDate: formatQuoteDate(quote.createdAt),
    contactName: displayValue(quote.customerName),
    company: displayValue(quote.customerCompany),
    customerTelephone: displayValue(formatUsPhoneForDisplay(quote.telephone)),
    customerEmail: displayValue(quote.email),
    totalPrice: formatTotalPrice(quote.sellingPriceUsd),
    deliveryStreetName: displayValue(quote.streetName, ""),
    deliveryExteriorNumber: displayValue(quote.exteriorNumber, ""),
    deliveryCity: displayValue(quote.city, ""),
    deliveryState: displayValue(quote.state, ""),
    deliveryZipCode: displayValue(quote.zipCode, ""),
    deliveryReference: displayValue(quote.deliveryReference, ""),
    deliveryOther: displayValue(quote.deliveryOther, ""),
    customerStreetName: displayValue(quote.customerAddress, ""),
    customerCity: displayValue(quote.customerCity, ""),
    customerState: displayValue(quote.customerState, ""),
    customerZipCode: displayValue(quote.customerZipCode, ""),
    customerInteriorNumber,
  };
}
