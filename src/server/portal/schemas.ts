import { z } from "zod";

export const portalLoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const portalRegisterSchema = z.object({
  name: z.string().trim().min(1, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const portalForgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
});

export const portalResetPasswordSchema = z.object({
  token: z.string().trim().min(1, "Reset token is required"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const portalProfileUpdateSchema = z
  .object({
    name: z.string().trim().min(1, "Full name is required").optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, "Password must be at least 8 characters").optional(),
  })
  .superRefine((data, ctx) => {
    const hasName = data.name !== undefined;
    const hasPasswordChange = Boolean(data.currentPassword || data.newPassword);

    if (!hasName && !hasPasswordChange) {
      ctx.addIssue({
        code: "custom",
        message: "No changes to save",
        path: ["name"],
      });
    }

    if (data.newPassword && !data.currentPassword) {
      ctx.addIssue({
        code: "custom",
        message: "Current password is required",
        path: ["currentPassword"],
      });
    }

    if (data.currentPassword && !data.newPassword) {
      ctx.addIssue({
        code: "custom",
        message: "New password is required",
        path: ["newPassword"],
      });
    }
  });

/** Client profile form: includes confirmPassword and compares name to the current value. */
export function createPortalProfileFormSchema(originalName: string) {
  return z
    .object({
      name: z.string().trim().min(1, "Full name is required."),
      currentPassword: z.string(),
      newPassword: z.string(),
      confirmPassword: z.string(),
    })
    .superRefine((data, ctx) => {
      const nameChanged = data.name !== originalName;
      const passwordChangeRequested = Boolean(
        data.currentPassword || data.newPassword || data.confirmPassword,
      );

      if (!nameChanged && !passwordChangeRequested) {
        ctx.addIssue({
          code: "custom",
          message: "No changes to save.",
          path: ["name"],
        });
        return;
      }

      if (!passwordChangeRequested) return;

      if (!data.currentPassword) {
        ctx.addIssue({
          code: "custom",
          message: "Current password is required.",
          path: ["currentPassword"],
        });
      }

      if (!data.newPassword) {
        ctx.addIssue({
          code: "custom",
          message: "New password is required.",
          path: ["newPassword"],
        });
      } else if (data.newPassword.length < 8) {
        ctx.addIssue({
          code: "custom",
          message: "Password must be at least 8 characters.",
          path: ["newPassword"],
        });
      }

      if (data.newPassword && data.newPassword !== data.confirmPassword) {
        ctx.addIssue({
          code: "custom",
          message: "New passwords do not match.",
          path: ["confirmPassword"],
        });
      }
    });
}

export type PortalProfileFormData = z.infer<ReturnType<typeof createPortalProfileFormSchema>>;

export const portalVerifyEmailSchema = z.object({
  token: z.string().trim().min(1, "Verification token is required"),
});
