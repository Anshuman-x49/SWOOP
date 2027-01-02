import { z } from "zod";
import { OTP_LENGTH } from "@/config/env";

export const emailFormSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address.")
    .transform((value) => value.toLowerCase()),
});

export type EmailFormValues = z.input<typeof emailFormSchema>;
export type EmailFormParsed = z.output<typeof emailFormSchema>;

export const otpSchema = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Enter all ${OTP_LENGTH} digits.`);

export const profileFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter a display name.")
    .max(50, "Display name must be 50 characters or fewer."),
});

export type ProfileFormValues = z.input<typeof profileFormSchema>;
export type ProfileFormParsed = z.output<typeof profileFormSchema>;

export const messageDraftSchema = z
  .string()
  .trim()
  .min(1, "Message cannot be empty.")
  .max(4000, "Message is too long.");

export function sanitizeOtpInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, OTP_LENGTH);
}
