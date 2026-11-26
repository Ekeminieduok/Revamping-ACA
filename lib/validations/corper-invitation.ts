
import { z } from "zod";

export const corperInvitationSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name must not exceed 100 characters."),

    email: z
      .email("Enter a valid email address.")
      .trim()
      .toLowerCase(),

    nyscCallupNumber: z
      .string()
      .trim()
      .min(5, "Enter a valid NYSC call-up number.")
      .max(50, "NYSC call-up number is too long."),

    stateCode: z
      .string()
      .trim()
      .toUpperCase()
      .length(2, "State code must contain exactly 2 letters.")
      .regex(/^[A-Z]{2}$/, "Enter a valid state code."),

    unitId: z
      .uuid("Select a valid department."),
  })
  .strict();

export type CorperInvitationInput = z.infer<
  typeof corperInvitationSchema
>;
