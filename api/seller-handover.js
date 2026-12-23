const { createClient } = require('@supabase/supabase-js');

const SITE_ORIGIN = 'https://coursemate-tutorial.vercel.app';

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', SITE_ORIGIN);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.headers.origin && req.headers.origin !== SITE_ORIGIN) return res.status(403).json({ error: 'Origin not allowed.' });
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    try {
        const match = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
        if (!match) return res.status(401).json({ error: 'Seller authentication required.' });
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!url || !key) return res.status(500).json({ error: 'Seller service is not configured.' });
        const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data: { user }, error: authError } = await db.auth.getUser(match[1]);
        if (authError || !user) return res.status(401).json({ error: 'Session expired. Please log in again.' });

        const { data: seller } = await db.from('sellers').select('seller_code').eq('user_id', user.id).maybeSingle();
        if (!seller) return res.status(403).json({ error: 'Seller account required.' });
        const orderNumber = String((req.body || {}).order_number || '').trim();
        if (!orderNumber || orderNumber.length > 100) return res.status(400).json({ error: 'Invalid order number.' });

        const { data: updated, error: updateError } = await db.from('logbook_orders')
            .update({ status: 'collected', picked_up_at: new Date().toISOString(), picked_up_by: seller.seller_code })
            .eq('order_number', orderNumber).eq('referrer_code', seller.seller_code)
            .eq('status', 'paid_instant').select('order_number').maybeSingle();
        if (updateError || !updated) return res.status(409).json({ error: 'This sale cannot be marked as handed over.' });
        return res.status(200).json({ success: true, order_number: orderNumber });
    } catch (error) {
        console.error('Seller handover failed:', error);
        return res.status(500).json({ error: 'Could not update the sale.' });
    }
};
