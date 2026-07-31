import {
  FOOTING_QUANTITY_DRIVERS,
  FOOTING_SERVICE_COMPONENTS,
  FOOTING_VALUE_DRIVERS,
  type FootingQuantityDriver,
  type FootingValueDriver,
} from "@/constants/footing-drivers";

const EXCEL_QUANTITY_DRIVER_MAP: Record<string, FootingQuantityDriver> = {
  percolumn: "perColumn",
  "per column": "perColumn",
  perworkingday: "perWorkingDay",
  "per working day": "perWorkingDay",
  hourspercolumn: "hoursPerColumn",
  "hours per column": "hoursPerColumn",
};

const EXCEL_VALUE_DRIVER_MAP: Record<string, FootingValueDriver> = {
  lfpercolumn: "lfPerColumn",
  "lf per column": "lfPerColumn",
  sqftpercolumn: "sqftPerColumn",
  "sqft per column": "sqftPerColumn",
  hourspercolumn: "hoursPerColumn",
  "hours per column": "hoursPerColumn",
};

function normalizeDriverKey(value: string) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");
}

export function normalizeFootingQuantityDriver(
  value: string | null | undefined,
): FootingQuantityDriver {
  const trimmed = String(value ?? "").trim();
  if ((FOOTING_QUANTITY_DRIVERS as readonly string[]).includes(trimmed)) {
    return trimmed as FootingQuantityDriver;
  }
  const normalized = normalizeDriverKey(trimmed);
  return EXCEL_QUANTITY_DRIVER_MAP[normalized] ?? "perColumn";
}

export function normalizeFootingValueDriver(value: string | null | undefined): FootingValueDriver {
  const trimmed = String(value ?? "").trim();
  if ((FOOTING_VALUE_DRIVERS as readonly string[]).includes(trimmed)) {
    return trimmed as FootingValueDriver;
  }
  const normalized = normalizeDriverKey(trimmed);
  return EXCEL_VALUE_DRIVER_MAP[normalized] ?? "lfPerColumn";
}

export function defaultLineTypeForComponent(component: string): "material" | "service" {
  const text = component.trim();
  if ((FOOTING_SERVICE_COMPONENTS as readonly string[]).includes(text)) return "service";
  return "material";
}

export function defaultInputTargetForComponent(component: string): "material" | "labor" {
  void component;
  return "material";
}

export function measureForValueDriver(driver: FootingValueDriver): string {
  switch (driver) {
    case "sqftPerColumn":
      return "SQFT";
    case "hoursPerColumn":
      return "HRS";
    default:
      return "LF";
  }
}
