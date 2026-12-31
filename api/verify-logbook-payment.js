const { createClient } = require('@supabase/supabase-js');

const SITE_ORIGIN = 'https://coursemate-tutorial.vercel.app';
const validEmail = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

async function sendOrderReceivedEmail(orderNumber, serviceKey) {
    try {
        const response = await fetch(SITE_ORIGIN + '/api/send-email', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + serviceKey
            },
            body: JSON.stringify({ type: 'order_received', order_number: orderNumber })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) {
            console.error('Order receipt email was not sent:', result.error || response.status);
            return false;
        }
        return true;
    } catch (error) {
        console.error('Order receipt email request failed:', error);
        return false;
    }
}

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
        const secret = process.env.PAYSTACK_SECRET_KEY;
        if (!url || !key || !secret) return res.status(500).json({ error: 'Payment verification is not configured.' });
        const body = req.body || {};
        const orderNumber = String(body.order_number || '').trim();
        const reference = String(body.reference || '').trim();
        if (!/^CMT-[A-F0-9]{32}$/.test(orderNumber) || !reference || reference.length > 100) {
            return res.status(400).json({ error: 'Invalid order or payment reference.' });
        }

        const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data: order, error: orderError } = await db.from('logbook_orders')
            .select('order_number,email,amount,status,payment_reference,order_type')
            .eq('order_number', orderNumber).maybeSingle();
        if (orderError || !order || order.order_type !== 'normal') return res.status(404).json({ error: 'Order not found.' });
        if (order.status === 'accepted' && order.payment_reference === reference) {
            const emailSent = await sendOrderReceivedEmail(orderNumber, key);
            return res.status(200).json({ success: true, alreadyProcessed: true, emailSent, order_number: orderNumber });
        }
        if (order.status !== 'pending' || order.payment_reference) return res.status(409).json({ error: 'Order is not awaiting payment.' });

        const response = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference), {
            headers: { Authorization: 'Bearer ' + secret }
        });
        const verification = await response.json();
        const transaction = verification && verification.data;
        if (!response.ok || !verification.status || !transaction || transaction.status !== 'success' ||
            transaction.reference !== reference || transaction.currency !== 'NGN' ||
            Number(transaction.amount) !== Number(order.amount) * 100 ||
            !validEmail(order.email) ||
            String(transaction.customer?.email || '').toLowerCase() !== order.email.toLowerCase()) {
            return res.status(400).json({ error: 'Payment could not be verified for this order.' });
        }

        const { data: updated, error: updateError } = await db.from('logbook_orders')
            .update({ payment_reference: reference, status: 'accepted' })
            .eq('order_number', orderNumber).eq('status', 'pending').is('payment_reference', null)
            .select('order_number').maybeSingle();
        if (updateError || !updated) {
            const { data: existing } = await db.from('logbook_orders')
                .select('order_number,status,payment_reference').eq('order_number', orderNumber).maybeSingle();
            if (existing?.status === 'accepted' && existing.payment_reference === reference) {
                const emailSent = await sendOrderReceivedEmail(orderNumber, key);
                return res.status(200).json({ success: true, alreadyProcessed: true, emailSent, order_number: orderNumber });
            }
            return res.status(409).json({ error: 'Payment was verified but order confirmation needs support.' });
        }
        const emailSent = await sendOrderReceivedEmail(orderNumber, key);
        return res.status(200).json({ success: true, emailSent, emailPending: !emailSent, order_number: orderNumber });
    } catch (error) {
        console.error('Logbook payment verification failed:', error);
        return res.status(500).json({ error: 'Payment verification failed.' });
    }
};
