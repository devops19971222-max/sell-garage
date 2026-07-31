import { PORTAL_CONTACT_INQUIRY_SUBJECTS } from "@/constants/portal-contact";
import { z } from "zod";

/** Shared person fields for contact inquiry forms. */
export const contactInquiryPersonFields = {
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  company: z.string().trim(),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z.string().trim(),
} as const;

export const contactInquirySchema = z.object({
  ...contactInquiryPersonFields,
  subject: z.enum(PORTAL_CONTACT_INQUIRY_SUBJECTS, {
    errorMap: () => ({ message: "Select an inquiry subject." }),
  }),
  message: z
    .string()
    .trim()
    .min(10, "Please provide details about your project, scope, or timeline."),
});

export type ContactInquiryData = z.infer<typeof contactInquirySchema>;

/** Form draft state allows an empty subject until the user picks one. */
export type ContactInquiryFormValues = Omit<ContactInquiryData, "subject"> & {
  subject: ContactInquiryData["subject"] | "";
};
