import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { corsHeaders } from '../_shared/cors.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // Verify the calling user is an authenticated super admin
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // User-scoped client to verify caller role
    const supabaseUser = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: `Bearer ${token}` } } }
    );

    const { data: { user: caller }, error: callerErr } = await supabaseUser.auth.getUser(token);
    if (callerErr || !caller) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check caller is a super_admin
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: callerRecord, error: roleErr } = await supabaseAdmin
      .from('admin_users')
      .select('role, is_active')
      .eq('id', caller.id)
      .single();

    if (roleErr || !callerRecord || callerRecord.role !== 'super_admin' || !callerRecord.is_active) {
      return new Response(JSON.stringify({ error: 'Forbidden: Super Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { name, email, password, role } = await req.json();

    if (!name || !email || !password || !role) {
      return new Response(JSON.stringify({ error: 'Missing required fields: name, email, password, role' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const validRoles = [
      'super_admin', 'operations_admin', 'verification_admin',
      'finance_admin', 'support_admin', 'content_admin', 'analytics_admin',
    ];
    if (!validRoles.includes(role)) {
      return new Response(JSON.stringify({ error: 'Invalid role' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create the auth user
    const { data: newUser, error: createErr } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { name },
    });

    if (createErr || !newUser.user) {
      console.error('Auth create error:', createErr);
      return new Response(JSON.stringify({ error: `Failed to create auth user: ${createErr?.message}` }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Insert into admin_users
    const { data: adminRecord, error: insertErr } = await supabaseAdmin
      .from('admin_users')
      .insert({ id: newUser.user.id, name, email, role, is_active: true })
      .select()
      .single();

    if (insertErr) {
      // Rollback: delete the auth user we just created
      await supabaseAdmin.auth.admin.deleteUser(newUser.user.id);
      console.error('Insert error:', insertErr);
      return new Response(JSON.stringify({ error: `Failed to create admin record: ${insertErr.message}` }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Log the action in audit_logs
    await supabaseAdmin.from('audit_logs').insert({
      admin_id: caller.id,
      admin_name: callerRecord ? name : 'Super Admin',
      admin_role: 'super_admin',
      action: 'CREATE_ADMIN',
      entity: 'admin_users',
      entity_id: newUser.user.id,
      details: `Created admin account for ${name} (${email}) with role: ${role}`,
      outcome: 'success',
    });

    return new Response(JSON.stringify({ data: adminRecord }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Unexpected error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
