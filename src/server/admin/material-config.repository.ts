import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export function getMaterialConfig() {
  return db.materialConfig.findUnique({ where: { id: "default" } });
}

export function updateMaterialConfig(data: Prisma.MaterialConfigUpdateInput) {
  return db.materialConfig.update({
    where: { id: "default" },
    data,
  });
}
