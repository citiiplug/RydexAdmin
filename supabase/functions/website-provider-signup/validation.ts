import { z } from 'https://esm.sh/zod@3.23.8';
import { HttpError } from '../_shared/http.ts';

export const registrationSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  business_name: z.string().trim().min(2).max(160),
  phone: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/),
  local_government_area: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  terms_accepted: z.literal(true),
  terms_version: z.literal('2026-11-03'),
});
export function parseRegistration(body: unknown) {
  const result = registrationSchema.safeParse(body);
  if (!result.success) throw new HttpError(400, 'Complete all registration fields and accept the current terms.');
  return result.data;
}
export function parseVerification(body: Record<string, unknown>) {
  const result = z.object({ code: z.string().regex(/^\d{6,10}$/), password: z.string().min(8).max(72).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/) }).safeParse(body);
  if (!result.success) throw new HttpError(400, 'Enter the full email code and a password of at least 8 characters with uppercase, lowercase, a number and a symbol.');
  return result.data;
}
