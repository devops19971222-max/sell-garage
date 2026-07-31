import { db } from "@/lib/db";
import { listEquipmentFleetSettings } from "@/server/admin/equipment-fleet-settings";

export type EquipmentFleetSettingUpdate = {
  product: string;
  minUnits: number;
  maxUnits: number;
  workingHoursPerDay: number;
  hoursPerHolePerColumn?: number | null;
};

export type EquipmentConfigUpdateInput = {
  maxDaysPerJob?: number;
  fleetSettings?: EquipmentFleetSettingUpdate[];
};

export async function getEquipmentConfigWithFleet() {
  const [config, fleetSettings] = await Promise.all([
    db.equipmentConfig.findUnique({ where: { id: "default" } }),
    listEquipmentFleetSettings(),
  ]);

  if (!config) {
    return null;
  }

  return { maxDaysPerJob: config.maxDaysPerJob, fleetSettings };
}

export async function updateEquipmentConfigWithFleet(
  body: EquipmentConfigUpdateInput,
) {
  return db.$transaction(async (tx) => {
    let maxDaysPerJob = body.maxDaysPerJob;

    if (maxDaysPerJob !== undefined) {
      const config = await tx.equipmentConfig.update({
        where: { id: "default" },
        data: { maxDaysPerJob },
      });
      maxDaysPerJob = config.maxDaysPerJob;
    } else {
      const config = await tx.equipmentConfig.findUniqueOrThrow({
        where: { id: "default" },
      });
      maxDaysPerJob = config.maxDaysPerJob;
    }

    if (body.fleetSettings) {
      for (const setting of body.fleetSettings) {
        await tx.equipmentFleetSetting.update({
          where: { product: setting.product },
          data: {
            minUnits: setting.minUnits,
            maxUnits: setting.maxUnits,
            workingHoursPerDay: setting.workingHoursPerDay,
            hoursPerHolePerColumn: setting.hoursPerHolePerColumn ?? null,
          },
        });
      }
    }

    const fleetSettings = await tx.equipmentFleetSetting.findMany({
      orderBy: { product: "asc" },
    });
    return { maxDaysPerJob, fleetSettings };
  });
}
