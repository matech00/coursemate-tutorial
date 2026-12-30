const { createClient } = require('@supabase/supabase-js');

const SITE_ORIGIN = 'https://coursemate-tutorial.vercel.app';
const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', SITE_ORIGIN);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.headers.origin && req.headers.origin !== SITE_ORIGIN) return res.status(403).json({ error: 'Origin not allowed.' });
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    try {
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!url || !key) return res.status(500).json({ error: 'Order lookup is not configured.' });
        const body = req.body || {};
        const orderNumber = String(body.order_number || '').trim().toUpperCase();
        const email = String(body.email || '').trim().toLowerCase();
        if (!orderNumber || orderNumber.length > 100 || !validEmail(email)) {
            return res.status(400).json({ error: 'Enter a valid order number and email address.' });
        }
        const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data: order, error } = await db.from('logbook_orders')
            .select('order_number,student_name,email,matric_number,phone,department,programme,level,student_group,study_centre,logbook_code,logbook_name,amount,status,order_date,delivery_date,referrer_code,order_type')
            .eq('order_number', orderNumber).ilike('email', email).maybeSingle();
        if (error || !order) return res.status(404).json({ error: 'No order matched those details.' });
        return res.status(200).json({ success: true, order });
    } catch (error) {
        console.error('Logbook order lookup failed:', error);
        return res.status(500).json({ error: 'Could not retrieve the order.' });
    }
};
