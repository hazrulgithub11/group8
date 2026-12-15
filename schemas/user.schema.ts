import { z } from "zod";

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(80, "Name must be 80 characters or fewer")
      .optional(),
    image: z
      .string()
      .trim()
      .url("Image must be a valid URL")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => data.name !== undefined || data.image !== undefined,
    "Provide at least one field to update",
  );

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
