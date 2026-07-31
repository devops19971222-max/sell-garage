export type MaterialQuantityRuleInput = {
  component: string;
  quantity: number;
  perComponent: string;
  sortOrder?: number;
};

/** Components allowed in global quantity rules (numerator and denominator). */
export const MATERIAL_RULE_PER_COMPONENTS = [
  "Column",
  "Beam",
  "Purlin",
  "Spurlin",
  "Plate",
  "PlateFastener",
  "PurlingFastener",
  "SpurlinFastener",
  "SupportTube",
  "ConnectionArm",
  "ConnectionFastener",
  "Arm",
  "Yolk",
  "MainColumn",
  "ArmFastener",
] as const;

export const DEFAULT_MATERIAL_QUANTITY_RULES: MaterialQuantityRuleInput[] = [
  { component: "Column", quantity: 1, perComponent: "Column", sortOrder: 0 },
  { component: "Beam", quantity: 1, perComponent: "Column", sortOrder: 1 },
  { component: "Plate", quantity: 1, perComponent: "Column", sortOrder: 2 },
  { component: "Purlin", quantity: 1, perComponent: "Purlin", sortOrder: 3 },
  { component: "Spurlin", quantity: 1, perComponent: "Spurlin", sortOrder: 4 },
  { component: "PlateFastener", quantity: 4, perComponent: "Plate", sortOrder: 5 },
  { component: "PurlingFastener", quantity: 4, perComponent: "Purlin", sortOrder: 6 },
  { component: "SpurlinFastener", quantity: 4, perComponent: "Spurlin", sortOrder: 7 },
  { component: "SupportTube", quantity: 2, perComponent: "Column", sortOrder: 8 },
  { component: "ConnectionArm", quantity: 1, perComponent: "Column", sortOrder: 9 },
  { component: "ConnectionFastener", quantity: 4, perComponent: "Column", sortOrder: 10 },
];

export function formatMaterialQuantityRule(rule: MaterialQuantityRuleInput) {
  return `${rule.quantity} ${rule.component} per ${rule.perComponent}`;
}
