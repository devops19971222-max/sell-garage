import { z } from "zod";

export const materialPriceSchema = z.object({
  productCode: z.string().min(1),
  type: z.string().min(1),
  material: z.string().min(1),
  structure: z.string().min(1),
  priceUsd: z.number().nonnegative(),
  weightLf: z.number().nonnegative().optional(),
  measure: z.string().min(1),
});
