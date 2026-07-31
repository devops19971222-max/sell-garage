import { z } from "zod";

const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required")
  .max(120, "Slug is too long")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens");

const statSchema = z.object({
  label: z.string().trim().min(1, "Stat label is required").max(60),
  value: z.string().trim().min(1, "Stat value is required").max(60),
});

export const showcaseProjectInputSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(1, "Title is required").max(160),
  location: z.string().trim().min(1, "Location is required").max(120),
  productLine: z.string().trim().min(1, "Product line is required").max(80),
  structureType: z.string().trim().min(1, "Structure type is required").max(80),
  description: z.string().trim().min(1, "Description is required").max(1000),
  imageUrl: z.string().trim().min(1, "Image is required").max(2000),
  stats: z.array(statSchema).max(6, "At most 6 stats"),
  featured: z.boolean(),
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});

export type ShowcaseProjectInput = z.infer<typeof showcaseProjectInputSchema>;
