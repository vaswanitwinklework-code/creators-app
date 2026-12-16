import { z } from "zod";

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;

export const emailSchema = z.object({
  email: z.string().trim().pipe(z.email("Please enter a valid email address.")),
});

export const phoneSchema = z.object({
  phone: z
    .string()
    .refine((v) => /^(91)?\d{10}$/.test(v.replace(/[\s+-]/g, "")), "Please enter a valid mobile number."),
});

export const newPasswordSchema = z.object({
  password: z
    .string()
    .refine(
      (v) => v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) && /[^A-Za-z0-9]/.test(v),
      "Password must be 8+ characters and include a letter, a number, and a symbol.",
    ),
});

export const loginSchema = z.object({ password: z.string().min(1) });

export const profileSchema = z.object({
  firstName: z.string().trim().min(1),
  lastName: z.string().trim().min(1),
  username: z
    .string()
    .trim()
    .regex(/^[a-z0-9._]{3,30}$/, "Use 3–30 lowercase letters, numbers, dots or underscores."),
});

export type ProfileValues = z.infer<typeof profileSchema>;

export function photoError(file: { type: string; size: number }): string | null {
  if (!["image/png", "image/jpeg"].includes(file.type)) return "Please use a PNG or JPG image.";
  if (file.size > MAX_PHOTO_BYTES) return "This file is too large. Please use a PNG or JPG under 5MB.";
  return null;
}
