import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

export function listLaborRoles() {
  return db.laborRole.findMany({ orderBy: { sortOrder: "asc" } });
}

export async function createLaborRole(
  data: Omit<Prisma.LaborRoleCreateInput, "sortOrder"> & {
    sortOrder?: number;
  },
) {
  let sortOrder = data.sortOrder;
  if (sortOrder === undefined) {
    const last = await db.laborRole.findFirst({
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });
    sortOrder = (last?.sortOrder ?? -1) + 1;
  }

  return db.laborRole.create({ data: { ...data, sortOrder } });
}

export function updateLaborRole(id: string, data: Prisma.LaborRoleUpdateInput) {
  return db.laborRole.update({ where: { id }, data });
}

export function deleteLaborRole(id: string) {
  return db.laborRole.delete({ where: { id } });
}

export function listLaborTimeEstimates() {
  return db.laborTimeEstimate.findMany({
    orderBy: [{ productCode: "asc" }, { structureType: "asc" }, { sortOrder: "asc" }],
  });
}

export async function createLaborTimeEstimate(
  data: Omit<Prisma.LaborTimeEstimateCreateInput, "sortOrder"> & {
    sortOrder?: number;
  },
) {
  let sortOrder = data.sortOrder;
  if (sortOrder === undefined) {
    const last = await db.laborTimeEstimate.findFirst({
      where: {
        productCode: data.productCode,
        structureType: data.structureType,
      },
      orderBy: { sortOrder: "desc" },
      select: { sortOrder: true },
    });
    sortOrder = (last?.sortOrder ?? -1) + 1;
  }

  return db.laborTimeEstimate.create({ data: { ...data, sortOrder } });
}

export function updateLaborTimeEstimate(
  id: string,
  data: Prisma.LaborTimeEstimateUpdateInput,
) {
  return db.laborTimeEstimate.update({ where: { id }, data });
}

export function deleteLaborTimeEstimate(id: string) {
  return db.laborTimeEstimate.delete({ where: { id } });
}

export function getLaborConfig() {
  return db.laborConfig.findUnique({ where: { id: "default" } });
}

export function upsertLaborConfig(data: Prisma.LaborConfigUpdateInput) {
  return db.laborConfig.update({
    where: { id: "default" },
    data,
  });
}
