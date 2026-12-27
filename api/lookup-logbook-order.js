const applyCors = require('../lib/api-cors');
const { createClient } = require('@supabase/supabase-js');
const enforceRateLimit = require('../lib/api-rate-limit');

const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

module.exports = async function handler(req, res) {
    if (!applyCors(req, res, 'POST, OPTIONS', 'Content-Type')) return res.status(403).json({ error: 'Origin not allowed.' });
if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    try {
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!url || !key) return res.status(500).json({ error: 'Order lookup is not configured.' });
        const body = req.body || {};
        const orderNumber = String(body.order_number || '').trim();
        const email = String(body.email || '').trim().toLowerCase();
        if (!orderNumber || orderNumber.length > 100 || !validEmail(email)) {
            return res.status(400).json({ error: 'Enter a valid order number and email address.' });
        }
        if (!await enforceRateLimit(req, res, { route: 'lookup-logbook-order-ip', limit: 10, windowSeconds: 600 })) return;
        if (!await enforceRateLimit(req, res, { route: 'lookup-logbook-order-pair', identity: orderNumber.toUpperCase() + ':' + email, includeIp: false, limit: 5, windowSeconds: 600 })) return;
        const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data: order, error } = await db.from('logbook_orders')
            .select('order_number,student_name,matric_number,level,student_group,logbook_code,logbook_name,amount,status,order_date,referrer_code')
            .eq('order_number', orderNumber).ilike('email', email).maybeSingle();
        if (error || !order) return res.status(404).json({ error: 'No order matched those details.' });
        return res.status(200).json({ success: true, order });
    } catch (error) {
        console.error('Logbook order lookup failed:', error);
        return res.status(500).json({ error: 'Could not retrieve the order.' });
    }
};
