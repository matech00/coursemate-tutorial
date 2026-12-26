const { createClient } = require('@supabase/supabase-js');

const APP_ORIGIN = 'https://coursemate-tutorial.vercel.app';
const validEmail = value => typeof value === 'string' &&
  value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', APP_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Vary', 'Origin');

  if (req.headers.origin && req.headers.origin !== APP_ORIGIN) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const authorization = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  if (!authorization) return res.status(401).json({ error: 'Authentication required' });

  const { email, full_name } = req.body || {};
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const normalizedName = typeof full_name === 'string' ? full_name.trim() : '';
  if (!validEmail(normalizedEmail) || !normalizedName || normalizedName.length > 120) {
    return res.status(400).json({ error: 'A valid email and full name (up to 120 characters) are required' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Admin invitation environment is not configured');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    const { data: authData, error: authError } = await adminClient.auth.getUser(authorization[1]);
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

    const { data: existingAdmin, error: existingError } = await adminClient
      .from('admins')
      .select('id')
      .eq('email', normalizedEmail)
      .maybeSingle();
    if (existingError) throw existingError;
    if (existingAdmin) return res.status(409).json({ error: 'This user is already an admin' });

    const { data: invitation, error: inviteError } = await adminClient.auth.admin.inviteUserByEmail(
      normalizedEmail,
      { data: { full_name: normalizedName }, redirectTo: APP_ORIGIN + '/login.html' }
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
      full_name: normalizedName,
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
