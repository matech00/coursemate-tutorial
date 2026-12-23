const { createClient } = require('@supabase/supabase-js');

const ALLOWED_ORIGIN = 'https://coursemate-tutorial.vercel.app';

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Vary', 'Origin');

    if (req.headers.origin && req.headers.origin !== ALLOWED_ORIGIN) {
        return res.status(403).json({ error: 'Origin not allowed' });
    }
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    try {
        const authorization = req.headers.authorization || '';
        const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);
        if (!tokenMatch) return res.status(401).json({ error: 'Authentication required' });

        const { name, email, password, seller_code } = req.body || {};
        if (typeof name !== 'string' || typeof email !== 'string' ||
            typeof password !== 'string' || typeof seller_code !== 'string') {
            return res.status(400).json({ error: 'Name, email, password and seller code are required' });
        }

        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanCode = seller_code.trim();
        if (!cleanName || cleanName.length > 120 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
            cleanEmail.length > 254 || password.length < 8 || password.length > 128 ||
            !/^[A-Za-z0-9_-]{3,32}$/.test(cleanCode)) {
            return res.status(400).json({ error: 'Check the seller name, email, password (at least 8 characters), and seller code (3–32 letters, numbers, _ or -)' });
        }

        const supabaseUrl = process.env.SUPABASE_URL;
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!supabaseUrl || !serviceRoleKey) {
            console.error('Seller API server configuration is missing');
            return res.status(500).json({ error: 'Server configuration missing' });
        }

        const adminClient = createClient(supabaseUrl, serviceRoleKey, {
            auth: { autoRefreshToken: false, persistSession: false }
        });

        const { data: authData, error: authError } = await adminClient.auth.getUser(tokenMatch[1]);
        if (authError || !authData?.user) {
            return res.status(401).json({ error: 'Invalid or expired session' });
        }

        const { data: actor, error: actorError } = await adminClient
            .from('admins')
            .select('role')
            .eq('user_id', authData.user.id)
            .maybeSingle();

        if (actorError || actor?.role !== 'super_admin') {
            return res.status(403).json({ error: 'Only a super administrator can create sellers' });
        }

        const { data: existingSeller, error: lookupError } = await adminClient
            .from('sellers')
            .select('id')
            .or(`email.eq.${cleanEmail},seller_code.eq.${cleanCode}`)
            .maybeSingle();

        if (lookupError) {
            console.error('Seller duplicate check failed:', lookupError);
            return res.status(500).json({ error: 'Could not validate seller details' });
        }
        if (existingSeller) {
            return res.status(409).json({ error: 'A seller with this email or seller code already exists' });
        }

        const { data: created, error: createError } = await adminClient.auth.admin.createUser({
            email: cleanEmail,
            password,
            email_confirm: true,
            user_metadata: { full_name: cleanName }
        });

        if (createError || !created?.user) {
            console.error('Seller auth creation failed:', createError?.message || 'No user returned');
            return res.status(400).json({ error: 'Could not create seller login. Check whether the email is already registered.' });
        }

        const { data: seller, error: sellerError } = await adminClient
            .from('sellers')
            .insert({
                name: cleanName,
                email: cleanEmail,
                seller_code: cleanCode,
                user_id: created.user.id,
                password: '' // Legacy NOT NULL column; authentication is handled by Supabase Auth.
            })
            .select('id, name, email, seller_code')
            .single();

        if (sellerError) {
            console.error('Seller record creation failed:', sellerError);
            await adminClient.auth.admin.deleteUser(created.user.id);
            return res.status(500).json({ error: 'Seller record could not be created. No login account was retained.' });
        }

        return res.status(201).json({ success: true, seller });
    } catch (error) {
        console.error('Unexpected seller API error:', error);
        return res.status(500).json({ error: 'Unexpected server error' });
    }
};
