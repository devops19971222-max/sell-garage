import { z } from "zod";
import { US_STATE_CODES } from "@/constants/us-states";
import {
  US_EXTERIOR_NUMBER_REGEX,
  US_INTERIOR_NUMBER_REGEX,
  US_PHONE_REGEX,
  US_ZIP_REGEX,
  formatUsPhoneForDisplay,
} from "@/lib/format-us-contact";
import { isUsCityInState } from "@/lib/us-cities";

const usStateSchema = z.enum(US_STATE_CODES, {
  errorMap: () => ({ message: "Select a state." }),
});

export const quoteContactFieldsObjectSchema = z.object({
  projectName: z
    .string()
    .trim()
    .min(2, "Project Name must be at least 2 characters.")
    .max(200, "Project Name must be 200 characters or fewer."),
  streetName: z
    .string()
    .trim()
    .min(2, "Street name must be at least 2 characters."),
  exteriorNumber: z
    .string()
    .trim()
    .min(1, "Exterior number is required.")
    .regex(US_EXTERIOR_NUMBER_REGEX, "Enter a valid exterior number."),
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
  customerName: z.string().trim().min(2, "Contact Name must be at least 2 characters."),
  customerCompany: z.string().trim().min(1, "Company name is required."),
  customerAddress: z
    .string()
    .trim()
    .min(2, "Address must be at least 2 characters."),
  customerCity: z.string().trim().min(1, "Select a city."),
  customerState: usStateSchema,
  customerZipCode: z
    .string()
    .trim()
    .min(1, "ZIP code is required.")
    .regex(US_ZIP_REGEX, "Enter a valid US ZIP code (12345 or 12345-6789)."),
  customerInteriorNumber: z
    .string()
    .trim()
    .max(20, "Interior number must be 20 characters or fewer.")
    .regex(US_INTERIOR_NUMBER_REGEX, "Enter a valid interior number.")
    .optional()
    .default(""),
  telephone: z
    .string()
    .trim()
    .regex(US_PHONE_REGEX, "Enter a valid US phone number.")
    .transform((value) => formatUsPhoneForDisplay(value)),
  email: z.string().trim().email("Enter a valid email address."),
});

export function validateUsCityInState(
  data: { state: string; city: string },
  ctx: z.RefinementCtx,
) {
  if (!isUsCityInState(data.state, data.city)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Select a city that matches the chosen state.",
      path: ["city"],
    });
  }
}

export function validateCustomerCityInState(
  data: z.infer<typeof quoteContactFieldsObjectSchema>,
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

export const quoteContactFieldsSchema = quoteContactFieldsObjectSchema
  .superRefine(validateUsCityInState)
  .superRefine(validateCustomerCityInState);

export type QuoteContactFields = z.infer<typeof quoteContactFieldsSchema>;

export const QUOTE_CONTACT_FIELD_KEYS = [
  "projectName",
  "streetName",
  "exteriorNumber",
  "city",
  "state",
  "zipCode",
  "deliveryReference",
  "deliveryOther",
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

export type QuoteContactFieldKey = (typeof QUOTE_CONTACT_FIELD_KEYS)[number];

export type QuoteContactFormData = {
  projectName: string;
  streetName: string;
  exteriorNumber: string;
  city: string;
  state: string;
  zipCode: string;
  deliveryReference: string;
  deliveryOther: string;
  customerName: string;
  customerCompany: string;
  customerAddress: string;
  customerCity: string;
  customerState: string;
  customerZipCode: string;
  customerInteriorNumber: string;
  telephone: string;
  email: string;
};

export const EMPTY_QUOTE_CONTACT_FORM_DATA: QuoteContactFormData = {
  projectName: "",
  streetName: "",
  exteriorNumber: "",
  city: "",
  state: "",
  zipCode: "",
  deliveryReference: "",
  deliveryOther: "",
  customerName: "",
  customerCompany: "",
  customerAddress: "",
  customerCity: "",
  customerState: "",
  customerZipCode: "",
  customerInteriorNumber: "",
  telephone: "",
  email: "",
};

export function normalizeQuoteContactFormData(
  data: Partial<QuoteContactFormData>,
): QuoteContactFormData {
  const normalized = { ...EMPTY_QUOTE_CONTACT_FORM_DATA, ...data };

  for (const key of QUOTE_CONTACT_FIELD_KEYS) {
    const value = normalized[key];
    if (value === undefined || value === null) {
      normalized[key] = "";
    }
  }

  return normalized;
}

export function getQuoteContactFieldError(
  key: QuoteContactFieldKey,
  data: QuoteContactFormData,
): string | undefined {
  const result = quoteContactFieldsSchema.safeParse(data);
  if (result.success) return undefined;

  for (const issue of result.error.issues) {
    if (issue.path[0] === key) return issue.message;
  }

  return undefined;
}

export function getQuoteContactFieldErrors(
  data: QuoteContactFormData,
): Partial<Record<QuoteContactFieldKey, string>> {
  const result = quoteContactFieldsSchema.safeParse(data);
  if (result.success) return {};

  const errors: Partial<Record<QuoteContactFieldKey, string>> = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0];
    if (
      typeof key === "string" &&
      QUOTE_CONTACT_FIELD_KEYS.includes(key as QuoteContactFieldKey) &&
      !errors[key as QuoteContactFieldKey]
    ) {
      errors[key as QuoteContactFieldKey] = issue.message;
    }
  }

  return errors;
}
