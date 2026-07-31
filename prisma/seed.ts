import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { existsSync, readFileSync } from "fs";
import { join } from "path";
import { defaultQuantityDriverForComponent } from "../src/lib/material-quantity-drivers";
import { DEFAULT_MATERIAL_QUANTITY_RULES } from "../src/constants/material-global-quantity-rules";
import { syncEquipmentFleetSettings } from "../src/server/admin/equipment-fleet-settings";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

type LegacyExtracted = {
  quoteSettings: {
    marginPercent: number;
    industryBenchmarkLow: number;
    industryBenchmarkHigh: number;
    highWindOrSnow: number;
  };
  materialSettings: { sqFtPerParkingSpace: number };
  laborSettings: {
    costPerSqFtUsd: number;
    prevailingWageChargeUsd: number;
    perDiemChargeUsd: number;
    inStateStates: string[];
  };
  materialPriceTable: Array<{
    productCode: string;
    type: string;
    material: string;
    structure: string;
    priceUsd: number;
    weightLf?: number;
    measure: string | null;
  }>;
  laborStates: string[];
  footingProducts: Array<{ product: string; priceUsd: number; metric: string }>;
};

function docPath(filename: string) {
  return join(process.cwd(), "doc", filename);
}

function readJsonFile<T>(filename: string): T {
  return JSON.parse(readFileSync(docPath(filename), "utf-8")) as T;
}

function shouldRun(moduleName: string) {
  const only = process.env.SEED_MODULES?.split(",").map((value) => value.trim()).filter(Boolean) ?? [];
  return only.length === 0 || only.includes(moduleName);
}

async function seedLegacy() {
  const path = docPath("excel-extracted.json");
  if (!existsSync(path)) {
    console.log("Skipped legacy seed — excel-extracted.json not found");
    return;
  }

  const extracted = readJsonFile<LegacyExtracted>("excel-extracted.json");

  await db.quoteConfig.upsert({
    where: { id: "default" },
    update: {
      currency: "USD",
      marginPercent: extracted.quoteSettings.marginPercent,
      sqFtPerParkingSpace: extracted.materialSettings.sqFtPerParkingSpace,
      costPerSqFtUsd: extracted.laborSettings.costPerSqFtUsd,
      prevailingWageChargeUsd: extracted.laborSettings.prevailingWageChargeUsd,
      perDiemChargeUsd: extracted.laborSettings.perDiemChargeUsd,
      industryBenchmarkLow: extracted.quoteSettings.industryBenchmarkLow,
      industryBenchmarkHigh: extracted.quoteSettings.industryBenchmarkHigh,
      highWindOrSnowBenchmark: extracted.quoteSettings.highWindOrSnow,
    },
    create: {
      id: "default",
      currency: "USD",
      marginPercent: extracted.quoteSettings.marginPercent,
      sqFtPerParkingSpace: extracted.materialSettings.sqFtPerParkingSpace,
      costPerSqFtUsd: extracted.laborSettings.costPerSqFtUsd,
      prevailingWageChargeUsd: extracted.laborSettings.prevailingWageChargeUsd,
      perDiemChargeUsd: extracted.laborSettings.perDiemChargeUsd,
      industryBenchmarkLow: extracted.quoteSettings.industryBenchmarkLow,
      industryBenchmarkHigh: extracted.quoteSettings.industryBenchmarkHigh,
      highWindOrSnowBenchmark: extracted.quoteSettings.highWindOrSnow,
    },
  });

  for (const row of extracted.materialPriceTable) {
    if (!row.productCode || !row.type || !row.material || !row.structure) continue;
    await db.materialPrice.upsert({
      where: {
        productCode_type_material_structure: {
          productCode: row.productCode,
          type: row.type,
          material: row.material,
          structure: row.structure,
        },
      },
      update: {
        priceUsd: row.priceUsd,
        weightLf: row.weightLf ?? 0,
        measure: row.measure ?? "LF",
      },
      create: {
        productCode: row.productCode,
        type: row.type,
        material: row.material,
        structure: row.structure,
        priceUsd: row.priceUsd,
        weightLf: row.weightLf ?? 0,
        measure: row.measure ?? "LF",
      },
    });
  }

  const inState = new Set(extracted.laborSettings.inStateStates);
  for (const stateCode of extracted.laborStates) {
    await db.usState.upsert({
      where: { stateCode },
      update: { isInState: inState.has(stateCode) },
      create: { stateCode, isInState: inState.has(stateCode) },
    });
  }

  console.log("Seeded legacy master data from excel-extracted.json");
}

async function seedEquipment() {
  const path = docPath("equipment-module-extracted.json");
  if (!existsSync(path)) {
    console.log("Skipped equipment seed — equipment-module-extracted.json not found");
    return;
  }

  const equipmentModule = readJsonFile<{
    constraints: {
      maxDaysPerJob: number;
      totalExcavators: number;
      maxExcavators: number;
      totalScissorLifts: number;
      maxScissorLifts: number;
      helixHoursPerDay: number;
      totalHelixExcavators: number;
      maxHelixExcavators: number;
      excavatorWorkingHoursPerDay: number;
      scissorWorkingHoursPerDay: number;
      hoursPerHolePerColumn: number;
    };
    timingEstimates: Array<{
      productCode: string;
      structureType: string;
      itemKey: string;
      inputField: string;
      equipmentProduct: string;
      hoursPerUnit: number;
      sortOrder?: number;
    }>;
    equipmentProducts: Array<{ product: string; costUsd: number; metric: string }>;
  }>("equipment-module-extracted.json");

  const { maxDaysPerJob } = equipmentModule.constraints;

  await db.equipmentConfig.upsert({
    where: { id: "default" },
    update: { maxDaysPerJob },
    create: { id: "default", maxDaysPerJob },
  });

  await db.equipmentTimingEstimate.deleteMany({
    where: {
      NOT: {
        OR: equipmentModule.timingEstimates.map((row) => ({
          productCode: row.productCode,
          structureType: row.structureType,
          itemKey: row.itemKey,
        })),
      },
    },
  });

  let equipmentTimingOrder = 0;
  for (const row of equipmentModule.timingEstimates) {
    if (!row.productCode || !row.structureType || !row.itemKey || row.hoursPerUnit === null) continue;
    await db.equipmentTimingEstimate.upsert({
      where: {
        productCode_structureType_itemKey: {
          productCode: row.productCode,
          structureType: row.structureType,
          itemKey: row.itemKey,
        },
      },
      update: {
        inputField: row.inputField,
        equipmentProduct: row.equipmentProduct,
        hoursPerUnit: row.hoursPerUnit,
        sortOrder: row.sortOrder ?? equipmentTimingOrder,
      },
      create: {
        productCode: row.productCode,
        structureType: row.structureType,
        itemKey: row.itemKey,
        inputField: row.inputField,
        equipmentProduct: row.equipmentProduct,
        hoursPerUnit: row.hoursPerUnit,
        sortOrder: row.sortOrder ?? equipmentTimingOrder,
      },
    });
    equipmentTimingOrder++;
  }

  const equipmentProductKeys = equipmentModule.equipmentProducts
    .map((row) => ({ product: row.product.trim(), metric: row.metric.trim() }))
    .filter((row) => row.product);

  await db.equipmentProduct.deleteMany({
    where: {
      NOT: {
        OR: equipmentProductKeys.map((row) => ({
          product: row.product,
          metric: row.metric,
        })),
      },
    },
  });

  for (const row of equipmentModule.equipmentProducts) {
    const product = row.product.trim();
    const metric = row.metric.trim();
    if (!product || row.costUsd === null) continue;
    await db.equipmentProduct.upsert({
      where: { product_metric: { product, metric } },
      update: { costUsd: row.costUsd },
      create: { product, costUsd: row.costUsd, metric },
    });
  }

  const legacy = equipmentModule.constraints;
  const legacyFleetByProduct: Record<
    string,
    {
      minUnits: number;
      maxUnits: number;
      workingHoursPerDay: number;
      hoursPerHolePerColumn?: number;
    }
  > = {
    Excavator: {
      minUnits: legacy.totalExcavators,
      maxUnits: legacy.maxExcavators,
      workingHoursPerDay: legacy.excavatorWorkingHoursPerDay,
    },
    "Scissor Lift": {
      minUnits: legacy.totalScissorLifts,
      maxUnits: legacy.maxScissorLifts,
      workingHoursPerDay: legacy.scissorWorkingHoursPerDay,
    },
    CostHelixPileExacator: {
      minUnits: legacy.totalHelixExcavators,
      maxUnits: legacy.maxHelixExcavators,
      workingHoursPerDay: legacy.helixHoursPerDay,
      hoursPerHolePerColumn: legacy.hoursPerHolePerColumn,
    },
  };

  const { syncEquipmentFleetSettings } = await import(
    "../src/server/admin/equipment-fleet-settings"
  );
  const fleetSettings = await syncEquipmentFleetSettings();

  for (const setting of fleetSettings) {
    const legacyValues = legacyFleetByProduct[setting.product];
    if (!legacyValues) continue;

    await db.equipmentFleetSetting.update({
      where: { id: setting.id },
      data: {
        minUnits: legacyValues.minUnits,
        maxUnits: legacyValues.maxUnits,
        workingHoursPerDay: legacyValues.workingHoursPerDay,
        hoursPerHolePerColumn: legacyValues.hoursPerHolePerColumn ?? null,
      },
    });
  }

  console.log(
    `Seeded EQUIPMENT Module: ${equipmentModule.timingEstimates.length} timing estimates, ${equipmentModule.equipmentProducts.length} products`,
  );
}

async function seedLabor() {
  const path = docPath("labor-module-extracted.json");
  if (!existsSync(path)) {
    console.log("Skipped labor seed — labor-module-extracted.json not found");
    return;
  }

  const laborModule = readJsonFile<{
    constraints: {
      minWorkers: number;
      maxWorkers: number;
      workingHoursPerDay: number;
      supervisorHoursPerDay: number;
      pmHoursPerDay: number;
      maxDaysPerJob: number;
      supervisorPerDiemUsd: number;
      supervisorPrevailingWageUsd: number;
    };
    timeEstimates: Array<{
      productCode: string;
      structureType: string;
      itemKey: string;
      hoursPerUnit: number;
      metric?: string;
    }>;
    laborRoles: Array<{ role: string; rateUsd: number; metric: string }>;
  }>("labor-module-extracted.json");

  await db.laborConfig.upsert({
    where: { id: "default" },
    update: laborModule.constraints,
    create: { id: "default", ...laborModule.constraints },
  });

  await db.laborTimeEstimate.deleteMany({
    where: {
      NOT: {
        OR: laborModule.timeEstimates.map((row) => ({
          productCode: row.productCode,
          structureType: row.structureType,
          itemKey: row.itemKey,
        })),
      },
    },
  });

  let estimateOrder = 0;
  for (const row of laborModule.timeEstimates) {
    if (!row.productCode || !row.structureType || !row.itemKey || row.hoursPerUnit === null) continue;
    await db.laborTimeEstimate.upsert({
      where: {
        productCode_structureType_itemKey: {
          productCode: row.productCode,
          structureType: row.structureType,
          itemKey: row.itemKey,
        },
      },
      update: {
        hoursPerUnit: row.hoursPerUnit,
        metric: row.metric ?? "hours",
        sortOrder: row.sortOrder ?? estimateOrder,
      },
      create: {
        productCode: row.productCode,
        structureType: row.structureType,
        itemKey: row.itemKey,
        hoursPerUnit: row.hoursPerUnit,
        metric: row.metric ?? "hours",
        sortOrder: row.sortOrder ?? estimateOrder,
      },
    });
    estimateOrder++;
  }

  const laborRoleNames = laborModule.laborRoles
    .map((row) => row.role)
    .filter((role): role is string => Boolean(role));

  await db.laborRole.deleteMany({
    where: { role: { notIn: laborRoleNames } },
  });

  let laborRoleOrder = 0;
  for (const row of laborModule.laborRoles) {
    if (!row.role || row.rateUsd === null) continue;
    await db.laborRole.upsert({
      where: { role: row.role },
      update: { rateUsd: row.rateUsd, metric: row.metric ?? "hour", sortOrder: laborRoleOrder++ },
      create: {
        role: row.role,
        rateUsd: row.rateUsd,
        metric: row.metric ?? "hour",
        sortOrder: laborRoleOrder++,
      },
    });
  }

  console.log(
    `Seeded LABOR Module: ${laborModule.timeEstimates.length} time estimates, ${laborModule.laborRoles.length} roles`,
  );
}

async function seedMaterial() {
  await seedMaterialQuantityRules();

  const path = docPath("material-module-extracted.json");
  if (!existsSync(path)) {
    console.log("Skipped material seed — material-module-extracted.json not found");
    return;
  }

  const materialModule = readJsonFile<{
    materialPriceTable: Array<{
      productCode: string;
      type: string;
      material: string;
      structure: string;
      priceUsd: number;
      weightLf?: number;
      measure: string | null;
    }>;
    bomLines: Array<{
      productCode: string;
      structureType: string;
      component: string;
      materialKey: string;
      quantityDriver?: string;
      quantityPerColumn: number;
      lengthLf: number;
      sortOrder: number;
      notes?: string | null;
    }>;
  }>("material-module-extracted.json");

  const priceKeys = materialModule.materialPriceTable
    .filter((row) => row.productCode && row.type && row.material && row.structure)
    .map((row) => ({
      productCode: row.productCode,
      type: row.type,
      material: row.material,
      structure: row.structure,
    }));

  await db.materialPrice.deleteMany({
    where: {
      NOT: {
        OR: priceKeys,
      },
    },
  });

  for (const row of materialModule.materialPriceTable) {
    if (!row.productCode || !row.type || !row.material || !row.structure) continue;
    await db.materialPrice.upsert({
      where: {
        productCode_type_material_structure: {
          productCode: row.productCode,
          type: row.type,
          material: row.material,
          structure: row.structure,
        },
      },
      update: {
        priceUsd: row.priceUsd,
        weightLf: row.weightLf ?? 0,
        measure: row.measure ?? "LF",
      },
      create: {
        productCode: row.productCode,
        type: row.type,
        material: row.material,
        structure: row.structure,
        priceUsd: row.priceUsd,
        weightLf: row.weightLf ?? 0,
        measure: row.measure ?? "LF",
      },
    });
  }

  await db.materialBomLine.deleteMany({
    where: {
      NOT: {
        OR: materialModule.bomLines.map((row) => ({
          productCode: row.productCode,
          structureType: row.structureType,
          component: row.component,
        })),
      },
    },
  });

  for (const row of materialModule.bomLines) {
    const quantityDriver =
      row.quantityDriver ?? defaultQuantityDriverForComponent(row.component);
    const quantityPerColumn =
      row.component === "PurlingFastener" || row.component === "SpurlinFastener"
        ? 4
        : row.quantityPerColumn;

    await db.materialBomLine.upsert({
      where: {
        productCode_structureType_component: {
          productCode: row.productCode,
          structureType: row.structureType,
          component: row.component,
        },
      },
      update: {
        materialKey: row.materialKey,
        quantityDriver,
        quantityPerColumn,
        lengthLf: row.lengthLf,
        sortOrder: row.sortOrder,
        notes: row.notes ?? null,
      },
      create: {
        productCode: row.productCode,
        structureType: row.structureType,
        component: row.component,
        materialKey: row.materialKey,
        quantityDriver,
        quantityPerColumn,
        lengthLf: row.lengthLf,
        sortOrder: row.sortOrder,
        notes: row.notes ?? null,
      },
    });
  }

  console.log(
    `Seeded MATERIAL Module: ${materialModule.materialPriceTable.length} prices, ${materialModule.bomLines.length} BOM lines`,
  );
}

async function seedMaterialQuantityRules() {
  for (const [index, rule] of DEFAULT_MATERIAL_QUANTITY_RULES.entries()) {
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

  console.log(`Seeded ${DEFAULT_MATERIAL_QUANTITY_RULES.length} global material quantity rules`);
}

async function seedFootings() {
  const path = docPath("footings-module-extracted.json");
  if (!existsSync(path)) {
    console.log("Skipped footings seed — footings-module-extracted.json not found");
    return;
  }

  const footingsModule = readJsonFile<{
    config: {
      spreadFootingCostPerLf: number;
      defaultSpreadFootingDepth: number;
    };
    footingPriceTable: Array<{
      footingType: string;
      productCode: string;
      structureType: string;
      material: string;
      structure: string;
      priceUsd: number;
      weightLf?: number;
      measure: string;
    }>;
    bomLines: Array<{
      footingType: string;
      productCode: string;
      structureType: string;
      component: string;
      materialKey: string;
      quantityDriver?: string;
      quantityPerColumn: number;
      lengthLf: number;
      sortOrder: number;
      notes?: string | null;
    }>;
    lengthLines: Array<{
      footingType: string;
      productCode: string;
      structureType: string;
      component: string;
      materialKey: string;
      valueDriver?: string;
      inputTarget?: string;
      lengthLf: number;
      sortOrder: number;
    }>;
    laborLines?: Array<{
      footingType: string;
      productCode: string;
      structureType: string;
      hoursPerColumn: number;
      valueDriver?: string;
      laborRole: string;
      sortOrder: number;
    }>;
    equipmentLines?: Array<{
      footingType: string;
      productCode: string;
      structureType: string;
      hoursPerColumn: number;
      valueDriver?: string;
      equipmentProduct: string;
      sortOrder: number;
    }>;
  }>("footings-module-extracted.json");

  const legacyLaborFromLength = footingsModule.lengthLines
    .filter((row) => row.component === "FieldLabor")
    .map((row) => ({
      footingType: row.footingType,
      productCode: row.productCode,
      structureType: row.structureType,
      hoursPerColumn: row.lengthLf,
      valueDriver: row.valueDriver ?? "hoursPerColumn",
      laborRole: row.materialKey === "FieldLabor" ? "Field Worker" : row.materialKey || "Field Worker",
      sortOrder: row.sortOrder,
    }));
  const variableLengthLines = footingsModule.lengthLines.filter(
    (row) => row.component !== "FieldLabor",
  );
  const laborLines = footingsModule.laborLines ?? legacyLaborFromLength;

  await db.footingConfig.upsert({
    where: { id: "default" },
    update: footingsModule.config,
    create: { id: "default", ...footingsModule.config },
  });

  const priceKeys = footingsModule.footingPriceTable.map((row) => ({
    footingType: row.footingType,
    productCode: row.productCode,
    structureType: row.structureType,
    material: row.material,
    structure: row.structure,
  }));

  await db.footingPrice.deleteMany({
    where: { NOT: { OR: priceKeys } },
  });

  for (const row of footingsModule.footingPriceTable) {
    await db.footingPrice.upsert({
      where: {
        footingType_productCode_structureType_material_structure: {
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          material: row.material,
          structure: row.structure,
        },
      },
      update: {
        priceUsd: row.priceUsd,
        weightLf: row.weightLf ?? 0,
        measure: row.measure,
      },
      create: {
        footingType: row.footingType,
        productCode: row.productCode,
        structureType: row.structureType,
        material: row.material,
        structure: row.structure,
        priceUsd: row.priceUsd,
        weightLf: row.weightLf ?? 0,
        measure: row.measure,
      },
    });
  }

  await db.footingBomLine.deleteMany({
    where: {
      NOT: {
        OR: footingsModule.bomLines.map((row) => ({
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          component: row.component,
        })),
      },
    },
  });

  for (const row of footingsModule.bomLines) {
    await db.footingBomLine.upsert({
      where: {
        footingType_productCode_structureType_component: {
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          component: row.component,
        },
      },
      update: {
        materialKey: row.materialKey,
        quantityDriver: row.quantityDriver ?? "perColumn",
        quantityPerColumn: row.quantityPerColumn,
        lengthLf: row.lengthLf,
        sortOrder: row.sortOrder,
        notes: row.notes ?? null,
      },
      create: {
        footingType: row.footingType,
        productCode: row.productCode,
        structureType: row.structureType,
        component: row.component,
        materialKey: row.materialKey,
        quantityDriver: row.quantityDriver ?? "perColumn",
        quantityPerColumn: row.quantityPerColumn,
        lengthLf: row.lengthLf,
        sortOrder: row.sortOrder,
        notes: row.notes ?? null,
      },
    });
  }

  await db.footingLengthLine.deleteMany({
    where: {
      NOT: {
        OR: variableLengthLines.map((row) => ({
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          component: row.component,
        })),
      },
    },
  });

  for (const row of variableLengthLines) {
    await db.footingLengthLine.upsert({
      where: {
        footingType_productCode_structureType_component: {
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          component: row.component,
        },
      },
      update: {
        materialKey: row.materialKey,
        valueDriver: row.valueDriver ?? "lfPerColumn",
        inputTarget: row.inputTarget ?? "material",
        lengthLf: row.lengthLf,
        sortOrder: row.sortOrder,
      },
      create: {
        footingType: row.footingType,
        productCode: row.productCode,
        structureType: row.structureType,
        component: row.component,
        materialKey: row.materialKey,
        valueDriver: row.valueDriver ?? "lfPerColumn",
        inputTarget: row.inputTarget ?? "material",
        lengthLf: row.lengthLf,
        sortOrder: row.sortOrder,
      },
    });
  }

  await db.footingLaborLine.deleteMany({
    where: {
      NOT: {
        OR: laborLines.map((row) => ({
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          laborRole: row.laborRole,
        })),
      },
    },
  });

  for (const row of laborLines) {
    await db.footingLaborLine.upsert({
      where: {
        footingType_productCode_structureType_laborRole: {
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          laborRole: row.laborRole,
        },
      },
      update: {
        hoursPerColumn: row.hoursPerColumn,
        valueDriver: row.valueDriver ?? "hoursPerColumn",
        sortOrder: row.sortOrder,
      },
      create: {
        footingType: row.footingType,
        productCode: row.productCode,
        structureType: row.structureType,
        hoursPerColumn: row.hoursPerColumn,
        valueDriver: row.valueDriver ?? "hoursPerColumn",
        laborRole: row.laborRole,
        sortOrder: row.sortOrder,
      },
    });
  }

  const equipmentLines = footingsModule.equipmentLines ?? [];
  await db.footingEquipmentLine.deleteMany({
    where: {
      NOT: {
        OR: equipmentLines.map((row) => ({
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          equipmentProduct: row.equipmentProduct,
        })),
      },
    },
  });

  for (const row of equipmentLines) {
    await db.footingEquipmentLine.upsert({
      where: {
        footingType_productCode_structureType_equipmentProduct: {
          footingType: row.footingType,
          productCode: row.productCode,
          structureType: row.structureType,
          equipmentProduct: row.equipmentProduct,
        },
      },
      update: {
        hoursPerColumn: row.hoursPerColumn,
        valueDriver: row.valueDriver ?? "hoursPerColumn",
        sortOrder: row.sortOrder,
      },
      create: {
        footingType: row.footingType,
        productCode: row.productCode,
        structureType: row.structureType,
        hoursPerColumn: row.hoursPerColumn,
        valueDriver: row.valueDriver ?? "hoursPerColumn",
        equipmentProduct: row.equipmentProduct,
        sortOrder: row.sortOrder,
      },
    });
  }

  await syncEquipmentFleetSettings();

  console.log(
    `Seeded FOOTINGS Module: ${footingsModule.footingPriceTable.length} prices, ${footingsModule.bomLines.length} BOM lines, ${variableLengthLines.length} length lines, ${laborLines.length} labor lines, ${equipmentLines.length} equipment lines`,
  );
}

async function main() {
  if (shouldRun("legacy")) await seedLegacy();
  if (shouldRun("equipment")) await seedEquipment();
  if (shouldRun("labor")) await seedLabor();
  if (shouldRun("material")) await seedMaterial();
  if (shouldRun("footings")) await seedFootings();
}

main()
  .then(() => db.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await db.$disconnect();
    process.exit(1);
  });
