import { db } from "@/lib/db";

export type MaterialQuantityRuleInput = {
  component: string;
  quantity: number;
  perComponent: string;
  sortOrder?: number;
};

export function listMaterialQuantityRules() {
  return db.materialQuantityRule.findMany({
    orderBy: [{ sortOrder: "asc" }, { component: "asc" }],
  });
}

/**
 * Replace the full rule set. Sequential writes — interactive $transaction is
 * unreliable on pooled Postgres (P2028).
 */
export async function replaceMaterialQuantityRules(
  rules: MaterialQuantityRuleInput[],
) {
  if (rules.length === 0) {
    await db.materialQuantityRule.deleteMany();
  } else {
    await db.materialQuantityRule.deleteMany({
      where: {
        NOT: {
          OR: rules.map((rule) => ({ component: rule.component })),
        },
      },
    });
  }

  for (const [index, rule] of rules.entries()) {
    await db.materialQuantityRule.upsert({
      where: { component: rule.component },
      update: {
        quantity: rule.quantity,
        perComponent: rule.perComponent,
        sortOrder: rule.sortOrder ?? index,
      },
      create: {
        component: rule.component,
        quantity: rule.quantity,
        perComponent: rule.perComponent,
        sortOrder: rule.sortOrder ?? index,
      },
    });
  }

  return listMaterialQuantityRules();
}
