import {
  MATERIAL_QUANTITY_DRIVERS,
  type MaterialQuantityDriver,
} from "@/constants/material-quantity-drivers";
import {
  derivePurlinBayCount,
  type BomDerivedQuantities,
} from "@/domain/bom-quantities";

type QuantityInput = Pick<
  BomDerivedQuantities,
  "totalColumns" | "totalPurlins" | "totalSPurlins" | "structureType"
>;

export function normalizeQuantityDriver(value: string | null | undefined): MaterialQuantityDriver {
  const trimmed = String(value ?? "").trim();
  if ((MATERIAL_QUANTITY_DRIVERS as readonly string[]).includes(trimmed)) {
    return trimmed as MaterialQuantityDriver;
  }
  return "column";
}

export function resolveMaterialBomLineQuantity(
  driver: string | null | undefined,
  quantityPerUnit: number,
  derived: QuantityInput,
) {
  const resolvedDriver = normalizeQuantityDriver(driver);
  const qty = Number(quantityPerUnit) || 0;

  switch (resolvedDriver) {
    case "purlinBay":
      return derivePurlinBayCount(derived.totalColumns) * qty;
    case "purlin":
      return derived.totalPurlins * qty;
    case "sPurlin":
      return derived.totalSPurlins * qty;
    case "column":
    default:
      return derived.totalColumns * qty;
  }
}
