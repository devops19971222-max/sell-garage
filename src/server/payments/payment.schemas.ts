import { z } from "zod";

export const manualPaymentBodySchema = z.object({
  method: z.enum(["WIRE", "MANUAL_ACH"]),
});

export type ManualPaymentBody = z.infer<typeof manualPaymentBodySchema>;
