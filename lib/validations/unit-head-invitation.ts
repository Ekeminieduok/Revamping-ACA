
import { z } from "zod";

export const unitHeadInvitationSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name is too long"),

  email: z
    .email("Enter a valid email address")
    .trim()
    .toLowerCase(),

  unitId: z.uuid("Select a valid unit"),
}).strict();

export type UnitHeadInvitationInput = z.infer<
  typeof unitHeadInvitationSchema
>;
