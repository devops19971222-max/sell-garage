import type { LaborConfig, LaborRole, LaborTimeEstimate } from "@prisma/client";
import {
  LABOR_HOUR_DISPLAY_LABELS,
  type LaborQuantityInput,
} from "@/constants/labor-time-drivers";
import { laborQuantityForItemKey } from "@/server/pricing/labor-quantity";
import type { BomDerivedQuantities } from "./bom-quantities";

export type LaborCalculatorInput = LaborQuantityInput & {
  prevailingWage: boolean;
  perDiem: boolean;
};

export type LaborLineItem = {
  category: string;
  description: string;
  quantity: number;
  quantityDisplay?: string;
  unit: string;
  unitPrice: number;
  rateSuffix?: string;
  lineTotal: number;
};

export type LaborCalculationResult = {
  derived: BomDerivedQuantities;
  inputs: LaborCalculatorInput;
  hourBreakdown: Array<{ label: string; quantity: number; hoursPerUnit: number; hours: number }>;
  totalHours: number;
  workingHoursPerDay: number;
  laborDaysPerWorker: number;
  hoursPerWorker: number;
  numberOfWorkers: number;
  totalWorkingDays: number;
  fieldWorkerRatePerHour: number;
  fieldWorkerTotal: number;
  fieldWorkerPerDiemTotal: number;
  supervisorRatePerHour: number;
  supervisorHoursPerJob: number;
  supervisorTotal: number;
  pmRatePerHour: number;
  pmHoursPerJob: number;
  pmTotal: number;
  totalLaborCost: number;
  lineItems: LaborLineItem[];
};

type PricingContext = {
  config: LaborConfig;
  roles: LaborRole[];
  timeEstimates: LaborTimeEstimate[];
};

function roleRate(roles: LaborRole[], name: string) {
  return roles.find((r) => r.role === name)?.rateUsd ?? 0;
}

function round2(value: number) {
  return Number(value.toFixed(2));
}

function buildHourBreakdown(input: LaborCalculatorInput, timeEstimates: LaborTimeEstimate[]) {
  return [...timeEstimates]
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((estimate) => {
      const quantity = laborQuantityForItemKey(input, estimate.itemKey);
      const hoursPerUnit = estimate.hoursPerUnit;
      return {
        label: LABOR_HOUR_DISPLAY_LABELS[estimate.itemKey] ?? estimate.itemKey,
        quantity,
        hoursPerUnit,
        hours: quantity * hoursPerUnit,
      };
    });
}

export function calculateLaborQuote(
  input: LaborCalculatorInput,
  context: PricingContext,
  derived: BomDerivedQuantities,
): LaborCalculationResult {
  const { config, roles, timeEstimates } = context;

  const hourBreakdown = buildHourBreakdown(input, timeEstimates);

  const totalHours = hourBreakdown.reduce((sum, row) => sum + row.hours, 0);
  const workingHoursPerDay = config.workingHoursPerDay;
  const laborDaysPerWorker = totalHours / workingHoursPerDay;

  let numberOfWorkers = config.minWorkers;
  let totalWorkingDays = Math.ceil(laborDaysPerWorker / numberOfWorkers);

  while (totalWorkingDays > config.maxDaysPerJob && numberOfWorkers < config.maxWorkers) {
    numberOfWorkers += 1;
    totalWorkingDays = Math.ceil(laborDaysPerWorker / numberOfWorkers);
  }

  const hoursPerWorker = numberOfWorkers > 0 ? totalHours / numberOfWorkers : 0;

  const fieldBase = roleRate(roles, "Field Worker");
  const prevailAdder = input.prevailingWage ? roleRate(roles, "PrevailWage Adder") : 0;
  const fieldWorkerRatePerHour = fieldBase + prevailAdder;
  const fieldWorkerLaborTotal = fieldWorkerRatePerHour * totalHours;

  const perDiemRatePerDay = input.perDiem ? roleRate(roles, "PerDiem Adder") : 0;
  const fieldWorkerPerDiemTotal =
    input.perDiem && perDiemRatePerDay > 0
      ? totalWorkingDays * numberOfWorkers * perDiemRatePerDay
      : 0;
  const fieldWorkerTotal = fieldWorkerLaborTotal + fieldWorkerPerDiemTotal;

  const supervisorBase = roleRate(roles, "Superviser");
  const supervisorPerDiem = input.perDiem ? config.supervisorPerDiemUsd : 0;
  const supervisorPrevailing = input.prevailingWage ? config.supervisorPrevailingWageUsd : 0;
  const supervisorRatePerHour = supervisorBase + supervisorPerDiem + supervisorPrevailing;
  const supervisorHoursPerJob = totalWorkingDays * config.supervisorHoursPerDay;
  const supervisorTotal = supervisorRatePerHour * supervisorHoursPerJob;

  const pmRatePerHour = roleRate(roles, "Project Manager");
  const pmHoursPerJob = totalWorkingDays * config.pmHoursPerDay;
  const pmTotal = pmRatePerHour * pmHoursPerJob;

  const totalLaborCost = fieldWorkerTotal + supervisorTotal + pmTotal;

  const lineItems: LaborLineItem[] = [
    {
      category: "Field Workers",
      description: "Field worker labor",
      quantity: totalHours,
      unit: "hours",
      unitPrice: fieldWorkerRatePerHour,
      rateSuffix: "/hr",
      lineTotal: fieldWorkerLaborTotal,
    },
    ...(fieldWorkerPerDiemTotal > 0
      ? [
          {
            category: "FieldWorkerPerDiem",
            description: "FieldWorkerPerDiem",
            quantity: totalWorkingDays * numberOfWorkers,
            quantityDisplay: `${totalWorkingDays} days (${numberOfWorkers} workers)`,
            unit: "days",
            unitPrice: perDiemRatePerDay,
            rateSuffix: "/day",
            lineTotal: fieldWorkerPerDiemTotal,
          },
        ]
      : []),
    {
      category: "Supervisor",
      description: "Supervisor labor",
      quantity: supervisorHoursPerJob,
      unit: "hours",
      unitPrice: supervisorRatePerHour,
      rateSuffix: "/hr",
      lineTotal: supervisorTotal,
    },
    {
      category: "Project Manager",
      description: "Project manager labor",
      quantity: pmHoursPerJob,
      unit: "hours",
      unitPrice: pmRatePerHour,
      rateSuffix: "/hr",
      lineTotal: pmTotal,
    },
  ];

  return {
    derived,
    inputs: input,
    hourBreakdown,
    totalHours: round2(totalHours),
    workingHoursPerDay: round2(workingHoursPerDay),
    laborDaysPerWorker: round2(laborDaysPerWorker),
    hoursPerWorker: round2(hoursPerWorker),
    numberOfWorkers,
    totalWorkingDays,
    fieldWorkerRatePerHour: round2(fieldWorkerRatePerHour),
    fieldWorkerTotal: round2(fieldWorkerTotal),
    fieldWorkerPerDiemTotal: round2(fieldWorkerPerDiemTotal),
    supervisorRatePerHour: round2(supervisorRatePerHour),
    supervisorHoursPerJob: round2(supervisorHoursPerJob),
    supervisorTotal: round2(supervisorTotal),
    pmRatePerHour: round2(pmRatePerHour),
    pmHoursPerJob: round2(pmHoursPerJob),
    pmTotal: round2(pmTotal),
    totalLaborCost: round2(totalLaborCost),
    lineItems: lineItems.map((item) => ({
      ...item,
      quantity: round2(item.quantity),
      unitPrice: round2(item.unitPrice),
      lineTotal: round2(item.lineTotal),
    })),
  };
}
