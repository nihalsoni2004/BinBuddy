import { z } from 'zod';

/**
 * Validation schema for the Category form.
 * Matches the backend's CategoryRequest DTO (@NotBlank, @DecimalMin).
 * Keeping backend + frontend validation in sync means users get
 * fast client-side feedback, and the backend enforces it as the source of truth.
 */
export const categorySchema = z.object({
  name: z.string()
    .min(1, "Category name is required")
    .max(100, "Name must be under 100 characters"),

  description: z.string()
    .max(500, "Description must be under 500 characters")
    .optional()
    .or(z.literal("")),

  pricePerKg: z.coerce.number()          // coerce string → number (form inputs are strings)
    .positive("Price must be greater than zero")
    .max(9999.99, "Price seems too high"),
});
