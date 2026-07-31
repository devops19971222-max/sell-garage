import { z } from "zod";

export const chatMessageBodySchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(5000, "Message must be 5000 characters or fewer."),
});

export type ChatMessageBodyInput = z.infer<typeof chatMessageBodySchema>;
