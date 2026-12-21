const { createClient } = require('@supabase/supabase-js');

const APP_ORIGIN = 'https://coursemate-tutorial.vercel.app';

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', APP_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  if (!token) return res.status(401).json({ error: 'Authentication required' });

  const { email, full_name } = req.body || {};
  if (typeof email !== 'string' || !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email.trim()) ||
      typeof full_name !== 'string' || !full_name.trim()) {
    return res.status(400).json({ error: 'A valid email and full name are required' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    console.error('Admin invitation environment is not configured');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const userClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    const { data: authData, error: authError } = await userClient.auth.getUser(token);
    if (authError || !authData?.user) {
      return res.status(401).json({ error: 'Invalid or expired session' });
    }

    const { data: actor, error: actorError } = await adminClient
      .from('admins')
      .select('role')
      .eq('user_id', authData.user.id)
      .maybeSingle();

    if (actorError) throw actorError;
    if (actor?.role !== 'super_admin') {
      return res.status(403).json({ error: 'Super admin permission required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const { data: existingAdmin, error: existingError } = await adminClient
      .from('admins')
      .select('id')
      .eq('email', normalizedEmail)
      .maybeSingle();
    if (existingError) throw existingError;
    if (existingAdmin) return res.status(409).json({ error: 'This user is already an admin' });

    const { data: invitation, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
      normalizedEmail,
      { data: { full_name: full_name.trim() }, redirectTo: APP_ORIGIN + '/login.html' }
    );
    if (inviteError) {
      console.error('Admin invitation failed:', inviteError.message);
      return res.status(400).json({ error: 'Could not send admin invitation. Check whether this email already has an account.' });
    }

    const invitedUser = invitation?.user;
    if (!invitedUser?.id) throw new Error('Invitation did not return a user');

    const { error: metadataError } = await adminClient.auth.admin.updateUserById(invitedUser.id, {
      app_metadata: { role: 'admin' }
    });
    if (metadataError) {
      await adminClient.auth.admin.deleteUser(invitedUser.id);
      throw metadataError;
    }

    const { error: insertError } = await adminClient.from('admins').insert({
      user_id: invitedUser.id,
      email: normalizedEmail,
      full_name: full_name.trim(),
      role: 'admin'
    });
    if (insertError) {
      await adminClient.auth.admin.deleteUser(invitedUser.id);
      throw insertError;
    }

    return res.status(200).json({ success: true, message: 'Admin invitation sent' });
  } catch (error) {
    console.error('Admin invitation error:', error.message);
    return res.status(500).json({ error: 'Unable to complete admin invitation' });
  }
};
