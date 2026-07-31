import type { QuoteListItem } from "@/domain/quote-list";
import type { QuoteListScope } from "@/server/quotes/quote.repository";

function formatQuoteListDate(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(value);
}

export function serializeQuotesForList(
  quotes: Array<{
    id: string;
    reference: string;
    streetName: string | null;
    exteriorNumber: string | null;
    city: string | null;
    state: string | null;
    zipCode: string | null;
    customerName: string | null;
    telephone: string | null;
    email: string | null;
    productCode: string;
    structureType: string;
    parkingSpaces: number;
    sellingPriceUsd: { toString(): string } | number | null;
    status: string;
    createdAt?: Date;
    user?: { name: string; email: string; blocked?: boolean } | null;
  }>,
): QuoteListItem[] {
  return quotes.map((quote) => ({
    id: quote.id,
    reference: quote.reference,
    streetName: quote.streetName,
    exteriorNumber: quote.exteriorNumber,
    city: quote.city,
    state: quote.state,
    zipCode: quote.zipCode,
    customerName: quote.customerName,
    telephone: quote.telephone,
    email: quote.email,
    productCode: quote.productCode,
    structureType: quote.structureType,
    parkingSpaces: quote.parkingSpaces,
    sellingPriceUsd:
      quote.sellingPriceUsd != null ? Number(quote.sellingPriceUsd) : null,
    status: quote.status,
    createdAt: quote.createdAt?.toISOString(),
    createdAtLabel: quote.createdAt ? formatQuoteListDate(quote.createdAt) : undefined,
    portalUser: quote.user
      ? {
          name: quote.user.name,
          email: quote.user.email,
          blocked: quote.user.blocked,
        }
      : null,
  }));
}

export type { QuoteListScope };
