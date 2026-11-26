
import { z } from "zod";

export const inviteSuperAdminSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.email().trim().toLowerCase(),
  ppaId: z.uuid(),
});

export type InviteSuperAdminInput = z.infer<
  typeof inviteSuperAdminSchema
>;
