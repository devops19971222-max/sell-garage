import type { AdminField } from "@/domain/admin-field";

export const EQUIPMENT_PRODUCTS = [
  "TeleHandler",
  "Scissor Lift",
  "Excavator",
  "ExcavatorWithDrill",
  "XLExcavatorWithHelixA",
  "CostHelixPileExacator",
  "GeneralTransportation",
  "HelixPileExTransport",
  "Gas",
] as const;

export const EQUIPMENT_METRICS = ["day", "one time", "hour"] as const;

export const equipmentProductFields: AdminField[] = [
  {
    key: "product",
    label: "Product",
    type: "select",
    options: [...EQUIPMENT_PRODUCTS],
    allowAddNew: true,
  },
  {
    key: "costUsd",
    label: "Cost ($)",
    type: "number",
  },
  {
    key: "metric",
    label: "Metric",
    type: "select",
    options: [...EQUIPMENT_METRICS],
    allowAddNew: true,
  },
];
