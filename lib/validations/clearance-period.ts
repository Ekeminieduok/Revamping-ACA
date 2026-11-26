import { z } from "zod";

export const createClearancePeriodSchema = z
  .object({
    periodMonth: z
      .string()
      .regex(
        /^\d{4}-(0[1-9]|1[0-2])-01$/,
        "Select a valid clearance month."
      ),
  })
  .strict();

export type CreateClearancePeriodInput = z.infer<
  typeof createClearancePeriodSchema
>;