import { z } from "zod";

export const calculatorProjectInputSchema = z.object({
  productCode: z.string().min(1),
  structureType: z.string().min(1),
  parkingSpaces: z.number().int().min(1).max(500),
});
