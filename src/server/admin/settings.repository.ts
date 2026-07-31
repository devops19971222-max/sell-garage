import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export function getQuoteConfig() {
  return db.quoteConfig.findUnique({ where: { id: "default" } });
}

export function upsertQuoteConfig(
  data: Omit<Prisma.QuoteConfigCreateInput, "id">,
) {
  return db.quoteConfig.upsert({
    where: { id: "default" },
    update: data,
    create: { id: "default", ...data },
  });
}
