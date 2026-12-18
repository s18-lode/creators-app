import { z } from "zod";

import { OTP_LENGTH } from "./constants";

// Shared by the forms and the API routes so both validate the same way.

export const emailSchema = z
  .string()
  .trim()
  .min(1, "Please enter your email address.")
  .email("Please enter a valid email address.");

/** 10-digit Indian mobile number; spaces and dashes are allowed while typing. */
export const phoneSchema = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit mobile number."));

export const PASSWORD_RULES = "Use 8+ characters with a mix of letters, numbers & symbols.";
const WEAK_PASSWORD =
  "Password must be 8+ characters and include a letter, a number, and a symbol.";

export const newPasswordSchema = z
  .string()
  .min(8, WEAK_PASSWORD)
  .regex(/[A-Za-z]/, WEAK_PASSWORD)
  .regex(/\d/, WEAK_PASSWORD)
  .regex(/[^A-Za-z0-9]/, WEAK_PASSWORD);

export const otpSchema = z
  .string()
  .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), "Enter the 6-digit code.");

const nameSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(40, "Keep it under 40 characters.")
  .regex(/^[\p{L}\p{M}' .-]+$/u, "Use letters only.");

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Username must be at least 3 characters.")
  .max(30, "Username must be 30 characters or fewer.")
  .regex(/^[a-z0-9._]+$/, "Use lowercase letters, numbers, dots or underscores.")
  .refine(
    (value) => !/^[._]|[._]$/.test(value),
    "Username can't start or end with a dot or underscore.",
  );

export const profileSchema = z.object({
  firstName: nameSchema,
  lastName: nameSchema,
  username: usernameSchema,
});

export type ProfileInput = z.infer<typeof profileSchema>;
