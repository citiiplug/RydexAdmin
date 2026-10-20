-- RydexAdmin: Manual Admin Seeding SQL
-- Note: It is strongly recommended to run `npm run seed:admin` locally instead,
-- which uses the Supabase Auth Admin API to properly configure identities and passwords.
-- 
-- If you need to manually link an existing auth user into public.admin_users:

-- 1. Ensure the user exists in public.admin_users with super_admin role
-- Replace <AUTH_USER_ID> and <EMAIL> with the user details from auth.users:
/*
INSERT INTO public.admin_users (id, name, email, role, is_active)
VALUES (
  '<AUTH_USER_ID>',
  'Super Admin',
  'admin@rydex.ng',
  'super_admin',
  true
)
ON CONFLICT (id) DO UPDATE SET
  role = 'super_admin',
  is_active = true,
  updated_at = now();
*/
