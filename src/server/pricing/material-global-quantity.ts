import type { MaterialQuantityRuleInput } from "@/constants/material-global-quantity-rules";

type DerivedComponentCountsInput = {
  totalColumns: number;
  totalPurlins: number;
  totalSPurlins: number;
};

/** Components whose totals come from parking / structure formulas, not global rules. */
const DERIVED_COUNT_COMPONENTS = new Set(["Column", "Purlin", "Spurlin"]);

export function buildComponentCounts(
  derived: DerivedComponentCountsInput,
  rules: MaterialQuantityRuleInput[],
) {
  const counts: Record<string, number> = {
    Column: derived.totalColumns,
    Purlin: derived.totalPurlins,
    Spurlin: derived.totalSPurlins,
  };

  const sortedRules = [...rules].sort(
    (left, right) => (left.sortOrder ?? 0) - (right.sortOrder ?? 0),
  );

  for (let pass = 0; pass < sortedRules.length + 1; pass++) {
    let changed = false;

    for (const rule of sortedRules) {
      if (DERIVED_COUNT_COMPONENTS.has(rule.component)) continue;

      const perCount = counts[rule.perComponent] ?? 0;
      const next = rule.quantity * perCount;

      if (counts[rule.component] !== next) {
        counts[rule.component] = next;
        changed = true;
      }
    }

    if (!changed) break;
  }

  return counts;
}

export function resolveQuantityFromGlobalRule(
  component: string,
  rules: MaterialQuantityRuleInput[],
  componentCounts: Record<string, number>,
) {
  const rule = rules.find((entry) => entry.component === component);
  if (!rule) return null;

  return rule.quantity * (componentCounts[rule.perComponent] ?? 0);
}
