import { z } from 'zod';

export const PROVIDER_TERMS_VERSION = '2026-11-03';
export const providerRegistrationSchema = z.object({
  full_name: z.string().trim().min(2, 'Enter your full name.').max(120),
  business_name: z.string().trim().min(2, 'Enter your company or business name.').max(160),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/, 'Enter a valid phone number, including your country code if needed.'),
  local_government_area: z.string().trim().min(2, 'Enter your local government area.').max(120),
  email: z.string().trim().email('Enter a valid email address.').max(254).transform((email) => email.toLowerCase()),
  terms_accepted: z.boolean().refine(Boolean, 'Accept the registration terms to continue.'),
});
export const providerVerificationSchema = z.object({
  code: z.string().trim().regex(/^\d{6,10}$/, 'Enter the full verification code from your email.'),
  password: z.string().min(8, 'Use at least 8 characters.').max(72, 'Use no more than 72 characters.')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, 'Include uppercase, lowercase, a number, and a symbol.'),
  confirm_password: z.string().min(1, 'Confirm your password.'),
}).refine((values) => values.password === values.confirm_password, { path: ['confirm_password'], message: 'Passwords do not match.' });
export type ProviderRegistrationValues = z.infer<typeof providerRegistrationSchema>;
export type ProviderVerificationValues = z.infer<typeof providerVerificationSchema>;
