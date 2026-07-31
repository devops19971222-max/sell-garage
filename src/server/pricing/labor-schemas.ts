import { z } from "zod";
import { calculatorProjectInputSchema } from "./calculator-project-schemas";

export const laborCalculatorInputSchema = calculatorProjectInputSchema.extend({
  prevailingWage: z.boolean().default(false),
  perDiem: z.boolean().default(false),
});
