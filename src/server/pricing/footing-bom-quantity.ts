import { normalizeFootingQuantityDriver } from "@/lib/footing-drivers";

export function resolveFootingBomQuantity(
  driver: string | null | undefined,
  bomQty: number,
  ctx: { totalColumns: number; workingDays: number },
): number {
  const resolved = normalizeFootingQuantityDriver(driver);
  const qty = Number(bomQty) || 0;

  switch (resolved) {
    case "perWorkingDay":
      return ctx.workingDays * qty;
    case "hoursPerColumn":
      return ctx.totalColumns * qty;
    case "perColumn":
    default:
      return ctx.totalColumns * qty;
  }
}
