import type { MaterialQuantityDriver } from "@/constants/material-quantity-drivers";

export function defaultQuantityDriverForComponent(component: string): MaterialQuantityDriver {
  switch (component.trim()) {
    case "Purlin":
    case "Spurlin":
      return "purlinBay";
    case "PurlingFastener":
      return "purlin";
    case "SpurlinFastener":
      return "sPurlin";
    default:
      return "column";
  }
}

/** Human-readable preview for admin Rules tab. */
export function describeDerivedQuantityRules(config: {
  cantileverPurlinsPerBeam: number;
  tSpanPurlinsPerBeam: number;
}) {
  return [
    {
      label: "Total columns",
      fullSemi: "roundup(parking ÷ 2) + 1",
      tSpan: "roundup(parking ÷ 4) + 1",
    },
    {
      label: "Purlin bays",
      fullSemi: "roundup(columns − 1)",
      tSpan: "roundup(columns − 1)",
    },
    {
      label: "Total purlins & S purlins",
      fullSemi: `roundup(columns − 1) × ${config.cantileverPurlinsPerBeam}`,
      tSpan: `roundup(columns − 1) × ${config.tSpanPurlinsPerBeam}`,
    },
  ];
}
