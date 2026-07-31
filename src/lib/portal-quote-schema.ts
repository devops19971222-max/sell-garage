import { z } from "zod";
import { US_STATE_CODES } from "@/constants/us-states";
import {
  US_EXTERIOR_NUMBER_REGEX,
  US_INTERIOR_NUMBER_REGEX,
  US_PHONE_REGEX,
  US_ZIP_REGEX,
} from "@/lib/format-us-contact";
import {
  EMPTY_QUOTE_CONTACT_FORM_DATA,
  QUOTE_CONTACT_FIELD_KEYS,
  normalizeQuoteContactFormData,
  validateUsCityInState,
  type QuoteContactFormData,
} from "@/lib/quote-contact-schema";
import { isUsCityInState } from "@/lib/us-cities";

const usStateSchema = z.enum(US_STATE_CODES, {
  errorMap: () => ({ message: "Select a state." }),
});

export type PortalQuoteFormData = QuoteContactFormData & {
  deliveredOnSite: boolean | null;
  installedOnSite: boolean | null;
};

export const PORTAL_QUOTE_FIELD_KEYS = [
  "deliveredOnSite",
  "installedOnSite",
  ...QUOTE_CONTACT_FIELD_KEYS,
] as const;

export type PortalQuoteFieldKey = (typeof PORTAL_QUOTE_FIELD_KEYS)[number];

export const EMPTY_PORTAL_QUOTE_FORM_DATA: PortalQuoteFormData = {
  ...EMPTY_QUOTE_CONTACT_FORM_DATA,
  deliveredOnSite: false,
  installedOnSite: false,
};

export function validatePortalOptionalContactFields(
  data: z.infer<typeof portalQuoteContactFieldsObjectSchema>,
  ctx: z.RefinementCtx,
) {
  if (data.projectName && data.projectName.length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Project Name must be at least 2 characters.",
      path: ["projectName"],
    });
  }

  if (data.streetName && data.streetName.length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Street name must be at least 2 characters.",
      path: ["streetName"],
    });
  }

  if (data.exteriorNumber && !US_EXTERIOR_NUMBER_REGEX.test(data.exteriorNumber)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Enter a valid exterior number.",
      path: ["exteriorNumber"],
    });
  }
}

export function validatePortalDeliveryToggles(
  data: z.infer<typeof portalQuoteContactFieldsObjectSchema>,
  ctx: z.RefinementCtx,
) {
  if (data.deliveredOnSite === null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Delivered On Site is required.",
      path: ["deliveredOnSite"],
    });
  }

  if (data.installedOnSite === null) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Installed on Site is required.",
      path: ["installedOnSite"],
    });
  }
}

export const portalQuoteContactFieldsObjectSchema = z.object({
  deliveredOnSite: z.boolean().nullable(),
  installedOnSite: z.boolean().nullable(),
  projectName: z.string().trim().max(200).optional().default(""),
  streetName: z.string().trim().optional().default(""),
  exteriorNumber: z.string().trim().optional().default(""),
  city: z.string().trim().min(1, "Select a city."),
  state: usStateSchema,
  zipCode: z
    .string()
    .trim()
    .min(1, "ZIP code is required.")
    .regex(US_ZIP_REGEX, "Enter a valid US ZIP code (12345 or 12345-6789)."),
  deliveryReference: z
    .string()
    .trim()
    .max(200, "Reference must be 200 characters or fewer.")
    .optional()
    .default(""),
  deliveryOther: z
    .string()
    .trim()
    .max(200, "Other must be 200 characters or fewer.")
    .optional()
    .default(""),
  customerName: z.string().trim().optional().default(""),
  customerCompany: z.string().trim().optional().default(""),
  customerAddress: z.string().trim().optional().default(""),
  customerCity: z.string().trim().optional().default(""),
  customerState: z.string().trim().optional().default(""),
  customerZipCode: z.string().trim().optional().default(""),
  customerInteriorNumber: z.string().trim().optional().default(""),
  telephone: z.string().trim().optional().default(""),
  email: z.string().trim().optional().default(""),
});

export const portalQuoteContactFieldsSchema = portalQuoteContactFieldsObjectSchema
  .superRefine(validatePortalDeliveryToggles)
  .superRefine(validateUsCityInState)
  .superRefine(validatePortalOptionalContactFields);

export function normalizePortalQuoteFormData(data: Partial<PortalQuoteFormData>): PortalQuoteFormData {
  return {
    ...normalizeQuoteContactFormData(data),
    deliveredOnSite: data.deliveredOnSite ?? false,
    installedOnSite: data.installedOnSite ?? false,
  };
}

export function getPortalQuoteFieldError(
  key: PortalQuoteFieldKey,
  data: PortalQuoteFormData,
): string | undefined {
  const result = portalQuoteContactFieldsSchema.safeParse(data);
  if (result.success) return undefined;

  for (const issue of result.error.issues) {
    if (issue.path[0] === key) return issue.message;
  }

  return undefined;
}

export function getPortalQuoteFieldErrors(
  data: PortalQuoteFormData,
): Partial<Record<PortalQuoteFieldKey, string>> {
  const result = portalQuoteContactFieldsSchema.safeParse(data);
  if (result.success) return {};

  const errors: Partial<Record<PortalQuoteFieldKey, string>> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (
      typeof key === "string" &&
      PORTAL_QUOTE_FIELD_KEYS.includes(key as PortalQuoteFieldKey) &&
      !errors[key as PortalQuoteFieldKey]
    ) {
      errors[key as PortalQuoteFieldKey] = issue.message;
    }
  }

  return errors;
}

export const PORTAL_QUOTE_SITE_FIELD_KEYS = [
  "projectName",
  "streetName",
  "exteriorNumber",
  "city",
  "state",
  "zipCode",
  "deliveryReference",
  "deliveryOther",
] as const;

export type PortalQuoteSiteFieldKey = (typeof PORTAL_QUOTE_SITE_FIELD_KEYS)[number];

export const PORTAL_QUOTE_CUSTOMER_FIELD_KEYS = [
  "customerName",
  "customerCompany",
  "customerAddress",
  "customerCity",
  "customerState",
  "customerZipCode",
  "customerInteriorNumber",
  "telephone",
  "email",
] as const;

export type PortalQuoteCustomerFieldKey = (typeof PORTAL_QUOTE_CUSTOMER_FIELD_KEYS)[number];

export const PORTAL_QUOTE_CUSTOMER_EDIT_FIELD_KEYS = [
  "customerCompany",
  "customerAddress",
  "customerCity",
  "customerState",
  "customerZipCode",
  "customerInteriorNumber",
  "telephone",
] as const;

export type PortalQuoteCustomerEditFieldKey = (typeof PORTAL_QUOTE_CUSTOMER_EDIT_FIELD_KEYS)[number];

export const portalQuoteSiteFieldsObjectSchema = portalQuoteContactFieldsObjectSchema.pick({
  projectName: true,
  streetName: true,
  exteriorNumber: true,
  city: true,
  state: true,
  zipCode: true,
  deliveryReference: true,
  deliveryOther: true,
});

function validatePortalSiteOptionalFields(
  data: z.infer<typeof portalQuoteSiteFieldsObjectSchema>,
  ctx: z.RefinementCtx,
) {
  validatePortalOptionalContactFields(
    data as z.infer<typeof portalQuoteContactFieldsObjectSchema>,
    ctx,
  );
}

export const updatePortalQuoteSiteSchema = portalQuoteSiteFieldsObjectSchema
  .superRefine(validateUsCityInState)
  .superRefine(validatePortalSiteOptionalFields);

export const updatePortalQuoteContactFieldsObjectSchema = z.object({
  customerCompany: z.string().trim().optional().default(""),
  customerAddress: z.string().trim().optional().default(""),
  customerCity: z.string().trim().min(1, "Select a city."),
  customerState: usStateSchema,
  customerZipCode: z.string().trim().optional().default(""),
  customerInteriorNumber: z.string().trim().optional().default(""),
  telephone: z.string().trim().optional().default(""),
});

export function validatePortalOptionalCustomerFields(
  data: z.infer<typeof updatePortalQuoteContactFieldsObjectSchema>,
  ctx: z.RefinementCtx,
) {
  if (data.customerAddress && data.customerAddress.length < 2) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Address must be at least 2 characters.",
      path: ["customerAddress"],
    });
  }

  if (data.customerZipCode && !US_ZIP_REGEX.test(data.customerZipCode)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Enter a valid US ZIP code (12345 or 12345-6789).",
      path: ["customerZipCode"],
    });
  }

  if (
    data.customerInteriorNumber &&
    !US_INTERIOR_NUMBER_REGEX.test(data.customerInteriorNumber)
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Enter a valid interior number.",
      path: ["customerInteriorNumber"],
    });
  }

  if (data.telephone && !US_PHONE_REGEX.test(data.telephone)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Enter a valid US phone number.",
      path: ["telephone"],
    });
  }
}

function validatePortalCustomerCityInState(
  data: z.infer<typeof updatePortalQuoteContactFieldsObjectSchema>,
  ctx: z.RefinementCtx,
) {
  if (!isUsCityInState(data.customerState, data.customerCity)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Select a city that matches the chosen state.",
      path: ["customerCity"],
    });
  }
}

export const updatePortalQuoteContactSchema = updatePortalQuoteContactFieldsObjectSchema
  .superRefine(validatePortalOptionalCustomerFields)
  .superRefine(validatePortalCustomerCityInState);

export type UpdatePortalQuoteSiteInput = z.infer<typeof updatePortalQuoteSiteSchema>;
export type UpdatePortalQuoteContactInput = z.infer<typeof updatePortalQuoteContactSchema>;

function getFieldErrorsFromSchema<T extends string>(
  result: z.SafeParseReturnType<unknown, unknown>,
  keys: readonly T[],
): Partial<Record<T, string>> {
  if (result.success) return {};

  const errors: Partial<Record<T, string>> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && keys.includes(key as T) && !errors[key as T]) {
      errors[key as T] = issue.message;
    }
  }

  return errors;
}

export function getPortalQuoteSiteFieldError(
  key: PortalQuoteSiteFieldKey,
  data: PortalQuoteFormData,
): string | undefined {
  const result = updatePortalQuoteSiteSchema.safeParse(data);
  if (result.success) return undefined;

  for (const issue of result.error.issues) {
    if (issue.path[0] === key) return issue.message;
  }

  return undefined;
}

export function getPortalQuoteSiteFieldErrors(
  data: PortalQuoteFormData,
): Partial<Record<PortalQuoteSiteFieldKey, string>> {
  return getFieldErrorsFromSchema(
    updatePortalQuoteSiteSchema.safeParse(data),
    PORTAL_QUOTE_SITE_FIELD_KEYS,
  );
}

export function getPortalQuoteCustomerFieldError(
  key: PortalQuoteCustomerFieldKey,
  data: PortalQuoteFormData,
): string | undefined {
  if (
    !PORTAL_QUOTE_CUSTOMER_EDIT_FIELD_KEYS.includes(key as PortalQuoteCustomerEditFieldKey)
  ) {
    return undefined;
  }

  const result = updatePortalQuoteContactSchema.safeParse({
    customerCompany: data.customerCompany,
    customerAddress: data.customerAddress,
    customerCity: data.customerCity,
    customerState: data.customerState,
    customerZipCode: data.customerZipCode,
    customerInteriorNumber: data.customerInteriorNumber,
    telephone: data.telephone,
  });
  if (result.success) return undefined;

  for (const issue of result.error.issues) {
    if (issue.path[0] === key) return issue.message;
  }

  return undefined;
}

export function getPortalQuoteCustomerFieldErrors(
  data: PortalQuoteFormData,
): Partial<Record<PortalQuoteCustomerFieldKey, string>> {
  return getFieldErrorsFromSchema(
    updatePortalQuoteContactSchema.safeParse({
      customerCompany: data.customerCompany,
      customerAddress: data.customerAddress,
      customerCity: data.customerCity,
      customerState: data.customerState,
      customerZipCode: data.customerZipCode,
      customerInteriorNumber: data.customerInteriorNumber,
      telephone: data.telephone,
    }),
    PORTAL_QUOTE_CUSTOMER_EDIT_FIELD_KEYS,
  );
}
