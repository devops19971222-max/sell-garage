import { HELIX_DAILY_RATE_PRODUCT } from "@/constants/equipment-runtime-config";
import type { EquipmentFleetSettingRecord } from "@/domain/equipment-fleet";
import { getDbClient, type DbTransaction } from "@/lib/db";
import type { EquipmentProduct } from "@prisma/client";

export type { EquipmentFleetSettingRecord } from "@/domain/equipment-fleet";

type FleetSettingsClient = {
  equipmentProduct: {
    findMany(args: {
      select: { product: true; metric: true };
    }): Promise<Array<Pick<EquipmentProduct, "product" | "metric">>>;
    count(args: { where: { product: string } }): Promise<number>;
  };
  equipmentFleetSetting: {
    createMany(args: {
      data: Array<{
        product: string;
        minUnits: number;
        maxUnits: number;
        workingHoursPerDay: number;
        hoursPerHolePerColumn?: number;
      }>;
      skipDuplicates?: boolean;
    }): Promise<{ count: number }>;
    findMany(args?: {
      where?: { product?: { notIn: string[] } };
      select?: { id: true };
      orderBy?: { product: "asc" };
    }): Promise<Array<{ id: string } | EquipmentFleetSettingRecord>>;
    deleteMany(args: {
      where: { id?: { in: string[] }; product?: string };
    }): Promise<{ count: number }>;
    findUnique(args: {
      where: { product: string };
    }): Promise<EquipmentFleetSettingRecord | null>;
    delete(args: { where: { id: string } }): Promise<EquipmentFleetSettingRecord>;
    update(args: {
      where: { id: string };
      data: { product: string };
    }): Promise<EquipmentFleetSettingRecord>;
  };
};

function fleetSettingsClient(tx?: DbTransaction): FleetSettingsClient {
  return getDbClient(tx) as unknown as FleetSettingsClient;
}

export const FLEET_CONFIGURABLE_METRICS = new Set(["day", "hour"]);

/** Rates that exist in the DB but do not use min/max fleet constants. */
export const FLEET_EXCLUDED_PRODUCTS = new Set(["gas"]);

export const DEFAULT_FLEET_SETTING = {
  minUnits: 1,
  maxUnits: 8,
  workingHoursPerDay: 6,
} as const;

export function isFleetExcludedProduct(product: string) {
  const key = product.trim().toLowerCase();
  return FLEET_EXCLUDED_PRODUCTS.has(key);
}

export function listFleetConfigurableProductNames(
  products: Array<Pick<EquipmentProduct, "product" | "metric">>,
): string[] {
  const names = new Set<string>();

  for (const row of products) {
    const product = row.product.trim();
    const metric = row.metric.trim().toLowerCase();
    if (!product || !FLEET_CONFIGURABLE_METRICS.has(metric)) continue;
    if (isFleetExcludedProduct(product)) continue;
    names.add(product);
  }

  return [...names].sort((a, b) => a.localeCompare(b));
}

export function fleetSettingsByProduct(
  settings: EquipmentFleetSettingRecord[],
): Map<string, EquipmentFleetSettingRecord> {
  return new Map(settings.map((setting) => [setting.product.trim(), setting]));
}

export async function syncEquipmentFleetSettings(tx?: DbTransaction) {
  const client = fleetSettingsClient(tx);
  const products = await client.equipmentProduct.findMany({
    select: { product: true, metric: true },
  });
  const activeProducts = listFleetConfigurableProductNames(products);

  if (activeProducts.length > 0) {
    await client.equipmentFleetSetting.createMany({
      data: activeProducts.map((product) => ({
        product,
        ...DEFAULT_FLEET_SETTING,
        ...(product === HELIX_DAILY_RATE_PRODUCT ? { hoursPerHolePerColumn: 0.5 } : {}),
      })),
      skipDuplicates: true,
    });
  }

  const obsolete = await client.equipmentFleetSetting.findMany({
    where: activeProducts.length > 0 ? { product: { notIn: activeProducts } } : undefined,
    select: { id: true },
  });

  if (obsolete.length > 0) {
    await client.equipmentFleetSetting.deleteMany({
      where: { id: { in: obsolete.map((row: { id: string }) => row.id) } },
    });
  }

  return client.equipmentFleetSetting.findMany({
    orderBy: { product: "asc" },
  }) as Promise<EquipmentFleetSettingRecord[]>;
}

export async function listEquipmentFleetSettings() {
  return syncEquipmentFleetSettings();
}

export async function renameEquipmentFleetSettingProduct(
  oldProduct: string,
  newProduct: string,
  tx?: DbTransaction,
) {
  const client = fleetSettingsClient(tx);
  const from = oldProduct.trim();
  const to = newProduct.trim();
  if (!from || !to || from === to) return;

  const existing = await client.equipmentFleetSetting.findUnique({ where: { product: from } });
  if (!existing) return;

  const target = await client.equipmentFleetSetting.findUnique({ where: { product: to } });
  if (target) {
    await client.equipmentFleetSetting.delete({ where: { id: existing.id } });
    return;
  }

  await client.equipmentFleetSetting.update({
    where: { id: existing.id },
    data: { product: to },
  });
}

export async function deleteEquipmentFleetSettingIfOrphaned(
  product: string,
  tx?: DbTransaction,
) {
  const client = fleetSettingsClient(tx);
  const name = product.trim();
  if (!name) return;

  const remainingRates = await client.equipmentProduct.count({ where: { product: name } });
  if (remainingRates > 0) return;

  await client.equipmentFleetSetting.deleteMany({ where: { product: name } });
}
