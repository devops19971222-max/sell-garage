import type { EquipmentProduct } from "@prisma/client";

export type EquipmentRentalMetric = "day" | "hour";

export type EquipmentRentalRate = {
  rateUsd: number;
  metric: EquipmentRentalMetric;
};

function findProductRate(products: EquipmentProduct[], product: string, metric: string) {
  const normalizedProduct = product.trim();
  const normalizedMetric = metric.trim();
  return products.find(
    (row) => row.product.trim() === normalizedProduct && row.metric.trim() === normalizedMetric,
  );
}

export function resolveRentalRate(
  products: EquipmentProduct[],
  product: string,
): EquipmentRentalRate | null {
  const normalizedProduct = product.trim();
  if (!normalizedProduct) return null;

  const dailyRate = findProductRate(products, normalizedProduct, "day");
  if (dailyRate) {
    return { rateUsd: dailyRate.costUsd, metric: "day" };
  }

  const hourlyRate = findProductRate(products, normalizedProduct, "hour");
  if (hourlyRate) {
    return { rateUsd: hourlyRate.costUsd, metric: "hour" };
  }

  return null;
}

export function productCost(products: EquipmentProduct[], product: string, metric: string) {
  return findProductRate(products, product, metric)?.costUsd ?? 0;
}

export function hasProductRate(products: EquipmentProduct[], product: string, metric: string) {
  return findProductRate(products, product, metric) !== undefined;
}
