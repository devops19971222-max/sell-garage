/** Initial order deposit: 10% of quote selling price. */
export const ORDER_DEPOSIT_RATE = 0.1;

export function depositAmountUsdFromSellingPrice(sellingPriceUsd: number) {
  if (!Number.isFinite(sellingPriceUsd) || sellingPriceUsd <= 0) return 0;
  return Math.round(sellingPriceUsd * ORDER_DEPOSIT_RATE * 100) / 100;
}

export function depositAmountCentsFromSellingPrice(sellingPriceUsd: number) {
  if (!Number.isFinite(sellingPriceUsd) || sellingPriceUsd <= 0) return 0;
  return Math.round(sellingPriceUsd * ORDER_DEPOSIT_RATE * 100);
}
