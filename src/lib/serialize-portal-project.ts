import type { PortalDepositState } from "@/lib/portal-deposit-state";
import { resolvePortalDepositState } from "@/lib/portal-deposit-state";
import type { QuoteStatus } from "@prisma/client";
import type { PortalProjectListItem } from "@/server/portal/quotes";

export type SerializedPortalProjectListItem = {
  id: string;
  reference: string;
  status: QuoteStatus;
  depositState: PortalDepositState;
  productCode: string;
  structureType: string;
  parkingSpaces: number;
  sellingPriceUsd: number | null;
  /** Sum of SUCCEEDED/PROCESSING payment amounts (deposit so far). */
  paidAmountUsd: number | null;
  /** Order total minus paid; only meaningful once payments have started. */
  remainingBalanceUsd: number | null;
  updatedAt: string;
  streetName: string | null;
  exteriorNumber: string | null;
  city: string | null;
  state: string | null;
  zipCode: string | null;
};

function toPlainNumber(value: unknown): number | null {
  if (value == null) return null;
  if (typeof value === "number") return value;
  if (typeof value === "object" && value !== null && "toNumber" in value) {
    return Number(value);
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}

function sumPaymentAmountsUsd(
  payments: PortalProjectListItem["payments"] | undefined,
): number | null {
  if (!payments?.length) return null;

  let total = 0;
  let hasAmount = false;
  for (const payment of payments) {
    const amount = toPlainNumber(payment.amountUsd);
    if (amount == null || !Number.isFinite(amount)) continue;
    total += amount;
    hasAmount = true;
  }

  return hasAmount ? Math.round(total * 100) / 100 : null;
}

function remainingBalanceUsd(
  sellingPriceUsd: number | null,
  paidAmountUsd: number | null,
): number | null {
  if (sellingPriceUsd == null || paidAmountUsd == null) return null;
  return Math.max(0, Math.round((sellingPriceUsd - paidAmountUsd) * 100) / 100);
}

/** Accepted orders and deposits still clearing (“Processing”). */
export function isPortalOngoingProject(
  status: QuoteStatus,
  depositState: PortalDepositState,
): boolean {
  if (status === "ACCEPTED") return true;
  return status === "SIGNED" && depositState === "checking";
}

export function serializePortalProjectListItem(
  quote: PortalProjectListItem,
): SerializedPortalProjectListItem {
  const sellingPriceUsd = toPlainNumber(quote.sellingPriceUsd);
  const depositState = resolvePortalDepositState(quote.payments);
  const paidAmountUsd = sumPaymentAmountsUsd(quote.payments);

  return {
    id: quote.id,
    reference: quote.reference,
    status: quote.status,
    depositState,
    productCode: quote.productCode,
    structureType: quote.structureType,
    parkingSpaces: quote.parkingSpaces,
    sellingPriceUsd,
    paidAmountUsd,
    remainingBalanceUsd: remainingBalanceUsd(sellingPriceUsd, paidAmountUsd),
    updatedAt: quote.updatedAt.toISOString(),
    streetName: quote.streetName,
    exteriorNumber: quote.exteriorNumber,
    city: quote.city,
    state: quote.state,
    zipCode: quote.zipCode,
  };
}

export function serializePortalProjectListItems(quotes: PortalProjectListItem[]) {
  return quotes.map(serializePortalProjectListItem);
}
