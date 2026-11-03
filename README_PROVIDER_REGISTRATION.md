# Website provider registration

## Flow

The landing page's **Register as a Provider** action opens the inline form. Name, company/business name, phone, declared local government area, email and registration-terms acceptance are required.

1. `website-provider-signup` validates the fields and creates a pending Supabase Auth user with website-provider metadata.
2. The approved `initialize_website_provider` database trigger creates the provider and user profile, recording LGA and server-timestamped terms acceptance. Verification/approval flags are not set by the browser.
3. Supabase generates a native email OTP. The existing configured Brevo sender delivers it; no Supabase SMTP template change is needed.
4. The user enters the OTP and chooses a password. The Edge Function verifies the OTP with Supabase before setting the password and verified-email profile flag.
5. The user signs in on the RYDEX app to complete onboarding and provider review. Email verification is not provider approval.

## Deployment and configuration

- Deploy the `supabase/functions/website-provider-signup/` function with its helper files. Its public gateway setting is `verify_jwt = false` in `supabase/config.toml`.
- Existing secrets used: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`; sender name prefers `BREVO_PROVIDER_SENDER_NAME`, then `BREVO_SENDER_NAME`.
- Brevo requires an authorised sender and transactional-email delivery quota. Email delivery failures retain the pending signup and show an actionable resend message rather than pretending delivery succeeded.
- Native OTP length/expiry and password policy follow Supabase Auth settings. The website accepts 6–10 digit codes and requires an 8–72 character password with uppercase/lowercase/number/symbol; stricter backend policies return an error.
- The approved provider LGA/terms SQL must already be applied. This feature does not change existing customer/provider registration endpoints or admin credentials.

## Security and persistence

- Existing completed customer/provider/admin accounts are never converted or overwritten. An unfinished website signup may be resumed without changing its original submitted details.
- Only a one-hour HMAC-signed transaction ticket and email are retained in browser session storage. Passwords and OTPs are never persisted or logged.
- A server-stored nonce invalidates earlier tickets after resending. Resends have a persisted 60-second cooldown and each ticket is limited to five verification attempts, in addition to native Auth protections.
- The temporary OTP-authenticated session stays on the server and is signed out locally after completion. It never replaces a signed-in administrator's browser session.
- LGA is returned by the provider admin API, mapped in both API/direct-query paths, shown in the provider directory and detail screen, and included in the dashboard's latest-five registration list (30-second refresh).
- Additional public-abuse protection, such as CAPTCHA and gateway/IP rate limiting, is recommended before high-volume public launch.

## Manual verification checklist

- Submit valid details; confirm the provider is pending with the exact LGA and terms version `2026-11-03`.
- Check the OTP email in a real mailbox, verify it, and sign in on the app with the chosen password.
- Confirm no existing admin browser session is changed by signup/verification.
- Try missing fields, missing terms acceptance, wrong/expired OTP, mismatched passwords, resends, and refresh during verification.
- Register an already completed account email; confirm its roles, business details and credentials are unchanged.
- Simulate Brevo failure; confirm pending registration and an explicit delivery-warning/resend state.
- Inspect recent registrations on the dashboard and the provider directory/detail screens. Old providers without LGA must show “Not provided”, never an inferred city or coverage area.

Email delivery and app sign-in require testing with a real mailbox; they are not asserted as tested by this source-code implementation.
