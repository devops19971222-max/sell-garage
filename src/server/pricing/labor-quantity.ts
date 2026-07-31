import type { LaborQuantityInput } from "@/constants/labor-time-drivers";

export function laborQuantityForItemKey(
  input: LaborQuantityInput,
  itemKey: string,
): number {
  switch (itemKey) {
    case "columns":
      return input.totalColumns;
    case "beams":
      return input.totalBeams;
    case "purlins":
      return input.totalPurlins;
    case "s_purlins":
      return input.totalSPurlins;
    case "support_tubes":
      return input.totalSupportTubes;
    default:
      return 0;
  }
}
