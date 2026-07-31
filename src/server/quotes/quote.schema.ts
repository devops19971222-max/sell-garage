import { z } from "zod";
import { MAX_BUILDINGS_PER_QUOTE } from "@/lib/building-label";
import {
  portalQuoteContactFieldsObjectSchema,
  quoteContactFieldsObjectSchema,
  updatePortalQuoteContactSchema,
  updatePortalQuoteSiteSchema,
  validateCustomerCityInState,
  validatePortalDeliveryToggles,
  validatePortalOptionalContactFields,
  validateUsCityInState,
} from "@/lib/quote-contact-validation";
import {
  BUILDING_ANGLE_DEGREE_OPTIONS,
  BUILDING_CLEAR_HEIGHT_FT_OPTIONS,
  BUILDING_COLOR_OPTIONS,
  BUILDING_FINISH_OPTIONS,
  BUILDING_TRIM_OPTIONS,
  DEFAULT_BUILDING_CLEAR_HEIGHT_FT,
  DEFAULT_BUILDING_FINISH,
  DEFAULT_BUILDING_TRIM,
} from "@/constants/building-appearance-fields";
import {
  DEFAULT_QUOTE_FOOTING_TYPE,
  QUOTE_FOOTING_TYPES,
} from "@/constants/footing-price-fields";

export const productCodeSchema = z.enum(["Carson", "Vetro", "Luise"]);
export const structureTypeSchema = z.enum(["Full-cantilever", "Semi-cantilever", "T-span"]);
export const buildingFinishSchema = z.enum(BUILDING_FINISH_OPTIONS);
export const buildingColorSchema = z.enum(BUILDING_COLOR_OPTIONS);
export const buildingTrimSchema = z.enum(BUILDING_TRIM_OPTIONS);

export const buildingQuoteInputSchema = z.object({
  productCode: productCodeSchema,
  structureType: structureTypeSchema,
  parkingSpaces: z.number().int().min(1).max(500),
  solarOrNonSolar: z.enum(["Solar", "Shadow"]).optional(),
  solarPanelSelected: z.enum(["Yes", "No"]).optional(),
  solarPanelWidthIn: z.number().positive().optional(),
  solarPanelLengthIn: z.number().positive().optional(),
  prevailingWage: z.boolean().default(false),
  footingType: z.enum(QUOTE_FOOTING_TYPES).default(DEFAULT_QUOTE_FOOTING_TYPE),
  spreadFootingDepth: z.number().positive().optional(),
  finish: buildingFinishSchema.default(DEFAULT_BUILDING_FINISH),
  color: buildingColorSchema.nullable().optional(),
  trim: buildingTrimSchema.default(DEFAULT_BUILDING_TRIM),
  angleDegrees: z
    .number()
    .int()
    .min(BUILDING_ANGLE_DEGREE_OPTIONS[0])
    .max(BUILDING_ANGLE_DEGREE_OPTIONS[BUILDING_ANGLE_DEGREE_OPTIONS.length - 1])
    .nullable()
    .optional(),
  clearHeightFt: z
    .number()
    .int()
    .refine((value) => BUILDING_CLEAR_HEIGHT_FT_OPTIONS.includes(value as (typeof BUILDING_CLEAR_HEIGHT_FT_OPTIONS)[number]), {
      message: "Clear height must be between 9 ft and 14 ft",
    })
    .default(DEFAULT_BUILDING_CLEAR_HEIGHT_FT),
});

export const quoteInputSchema = quoteContactFieldsObjectSchema
  .merge(buildingQuoteInputSchema)
  .superRefine(validateUsCityInState)
  .superRefine(validateCustomerCityInState);

export const createQuoteSchema = quoteContactFieldsObjectSchema
  .merge(
    z.object({
      buildings: z.array(buildingQuoteInputSchema).min(1).max(MAX_BUILDINGS_PER_QUOTE),
    }),
  )
  .superRefine(validateUsCityInState)
  .superRefine(validateCustomerCityInState);

export const createPortalQuoteSchema = portalQuoteContactFieldsObjectSchema
  .merge(
    z.object({
      buildings: z.array(buildingQuoteInputSchema).min(1).max(MAX_BUILDINGS_PER_QUOTE),
    }),
  )
  .superRefine(validatePortalDeliveryToggles)
  .superRefine(validateUsCityInState)
  .superRefine(validatePortalOptionalContactFields)
  .transform((data) => ({
    ...data,
    deliveredOnSite: data.deliveredOnSite as boolean,
    installedOnSite: data.installedOnSite as boolean,
  }));

export const calculateQuoteSchema = z.union([
  buildingQuoteInputSchema,
  z.object({
    buildings: z.array(buildingQuoteInputSchema).min(1).max(MAX_BUILDINGS_PER_QUOTE),
  }),
]);

export const updateQuoteStatusSchema = z.object({
  status: z.enum(["DRAFT", "SIGNED", "ACCEPTED", "REJECTED"]),
});

export const patchPortalQuoteSchema = z.union([
  z.intersection(z.object({ section: z.literal("site") }), updatePortalQuoteSiteSchema),
  z.intersection(z.object({ section: z.literal("contact") }), updatePortalQuoteContactSchema),
]);
