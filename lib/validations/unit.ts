
import { z } from "zod";

export const createUnitSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Unit name must contain at least 2 characters")
    .max(100, "Unit name is too long"),
}).strict();

export type CreateUnitInput = z.infer<
  typeof createUnitSchema
>;
