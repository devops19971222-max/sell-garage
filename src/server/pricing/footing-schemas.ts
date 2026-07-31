import { z } from "zod";
import { calculatorProjectInputSchema } from "./calculator-project-schemas";

export const footingCalculatorInputSchema = calculatorProjectInputSchema.extend({
  footingType: z.enum(["Inserted", "AnchorBolts", "Spread Footing", "HelixPile"]),
  spreadFootingDepth: z.number().positive().optional(),
  workingDays: z.number().int().positive().optional(),
});
