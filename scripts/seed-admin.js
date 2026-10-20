import { createClient } from '@supabase/supabase-js';
import process from 'node:process';
import fs from 'node:fs';
import path from 'node:path';

// Load .env manually if not preloaded
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx !== -1) {
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^['"]|['"]$/g, '');
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Error: Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function createOrUpdateAdmin({ email, password, name, role = 'super_admin' }) {
  console.log(`\n⚙️  Processing admin user: ${email}...`);

  const { data: usersData, error: listErr } = await supabase.auth.admin.listUsers();
  if (listErr) {
    console.error('❌ Failed to list auth users:', listErr.message);
    return false;
  }

  let user = usersData?.users?.find((u) => u.email?.toLowerCase() === email.toLowerCase());

  if (!user) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name },
    });
    if (createErr) {
      console.error(`❌ Failed to create auth user for ${email}:`, createErr.message);
      return false;
    }
    user = created.user;
    console.log(`✅ Created Supabase Auth user (ID: ${user.id})`);
  } else {
    const { data: updated, error: updateErr } = await supabase.auth.admin.updateUserById(user.id, {
      password,
      email_confirm: true,
      user_metadata: { name },
    });
    if (updateErr) {
      console.error(`❌ Failed to update auth user for ${email}:`, updateErr.message);
      return false;
    }
    user = updated.user;
    console.log(`✅ Updated password & confirmed auth user (ID: ${user.id})`);
  }

  const { data: adminRecord, error: adminErr } = await supabase
    .from('admin_users')
    .upsert({
      id: user.id,
      name,
      email,
      role,
      is_active: true,
      updated_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (adminErr) {
    console.error(`❌ Failed to upsert public.admin_users record:`, adminErr.message);
    return false;
  }

  console.log(`✅ Successfully provisioned ${role} record in admin_users:`, adminRecord.email);
  return true;
}

async function main() {
  console.log('🚀 RydexAdmin: Seeding default admin users...');

  // 1. Primary demo admin (matches the "Demo Login" button in UI)
  await createOrUpdateAdmin({
    email: 'admin@rydex.ng',
    password: 'Admin@2026',
    name: 'Super Admin',
    role: 'super_admin',
  });

  // 2. Test admin user
  await createOrUpdateAdmin({
    email: 'test.admin@rydex.test',
    password: 'Admin@2026',
    name: 'Test Admin',
    role: 'super_admin',
  });

  console.log('\n=========================================');
  console.log('🎉 Setup Complete! Admin credentials ready:');
  console.log('-----------------------------------------');
  console.log('Option 1 (Demo Login button in UI):');
  console.log('  Email:    admin@rydex.ng');
  console.log('  Password: Admin@2026');
  console.log('-----------------------------------------');
  console.log('Option 2:');
  console.log('  Email:    test.admin@rydex.test');
  console.log('  Password: Admin@2026');
  console.log('=========================================\n');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
