const applyCors = require('../lib/api-cors');
const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');
const enforceRateLimit = require('../lib/api-rate-limit');

const validEmail = value => typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const customField = (metadata, name) => Array.isArray(metadata?.custom_fields)
    ? metadata.custom_fields.find(field => field?.variable_name === name)?.value
    : undefined;

module.exports = async function handler(req, res) {
    if (!applyCors(req, res, 'POST, OPTIONS', 'Content-Type')) return res.status(403).json({ error: 'Origin not allowed.' });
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

        if (!await enforceRateLimit(req, res, { route: 'verify-logbook-payment-ip', limit: 10, windowSeconds: 600 })) return;
        if (!await enforceRateLimit(req, res, { route: 'verify-logbook-payment-pair', identity: orderNumber.toUpperCase() + ':' + reference, includeIp: false, limit: 5, windowSeconds: 600 })) return;

        const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data: order, error: orderError } = await db.from('logbook_orders')
            .select('order_number,email,student_name,logbook_code,logbook_name,amount,status,payment_reference,order_type')
            .eq('order_number', orderNumber).maybeSingle();
        if (orderError || !order || order.order_type !== 'normal') return res.status(404).json({ error: 'Order not found.' });
        if (order.status === 'accepted' && order.payment_reference === reference) {
            return res.status(200).json({ success: true, alreadyProcessed: true, order_number: orderNumber });
        }
        if (order.status !== 'pending' || order.payment_reference) return res.status(409).json({ error: 'Order is not awaiting payment.' });

        const { data: reusedReference, error: referenceError } = await db.from('logbook_orders')
            .select('order_number').eq('payment_reference', reference).neq('order_number', orderNumber).limit(1).maybeSingle();
        if (referenceError) throw referenceError;
        if (reusedReference) return res.status(409).json({ error: 'This payment reference is already linked to another order.' });

        const response = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference), {
            headers: { Authorization: 'Bearer ' + secret }
        });
        const verification = await response.json();
        const transaction = verification && verification.data;
        if (!response.ok || !verification.status || !transaction) {
            return res.status(502).json({ error: 'Paystack verification is temporarily unavailable. Please retry confirmation.' });
        }
        if (transaction.status !== 'success') {
            return res.status(402).json({ error: 'Payment was not completed. You can safely try again.' });
        }
        if (transaction.reference !== reference || transaction.currency !== 'NGN' ||
            Number(transaction.amount) !== Number(order.amount) * 100 ||
            String(customField(transaction.metadata, 'order_number') || '') !== orderNumber ||
            !validEmail(order.email) ||
            String(transaction.customer?.email || '').toLowerCase() !== order.email.toLowerCase()) {
            return res.status(400).json({ error: 'Payment could not be verified for this order.' });
        }

        const { data: updated, error: updateError } = await db.from('logbook_orders')
            .update({ payment_reference: reference, status: 'accepted' })
            .eq('order_number', orderNumber).eq('status', 'pending').is('payment_reference', null)
            .select('order_number').maybeSingle();
        if (updateError?.code === '23505') {
            return res.status(409).json({ error: 'This payment reference is already linked to another order.' });
        }
        if (updateError || !updated) {
            const { data: existing } = await db.from('logbook_orders')
                .select('order_number,status,payment_reference').eq('order_number', orderNumber).maybeSingle();
            if (existing?.status === 'accepted' && existing.payment_reference === reference) {
                return res.status(200).json({ success: true, alreadyProcessed: true, order_number: orderNumber });
            }
            return res.status(409).json({ error: 'Payment was verified but order confirmation needs support.' });
        }
        let emailSent = false;
        if (validEmail(order.email) && process.env.GMAIL_APP_PASSWORD) {
            try {
                const mailer = nodemailer.createTransport({
                    service: 'gmail',
                    auth: { user: 'coursematetutorial@gmail.com', pass: process.env.GMAIL_APP_PASSWORD }
                });
                await mailer.sendMail({
                    from: '"CourseMate Logbook" <coursematetutorial@gmail.com>',
                    to: order.email,
                    subject: 'Order Received - ' + order.order_number,
                    text: 'Hello ' + (order.student_name || 'Student') + ', your logbook order ' + order.order_number + ' has been received.',
                    html: '<h2>Order Received</h2><p>Hello <b>' + String(order.student_name || 'Student').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) + '</b>, we have received your logbook request.</p><p><b>Order:</b> ' + order.order_number + '<br><b>Logbook:</b> ' + String(order.logbook_code || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) + ' - ' + String(order.logbook_name || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) + '<br><b>Amount:</b> ₦' + Number(order.amount || 0).toLocaleString('en-NG') + '</p>'
                });
                emailSent = true;
            } catch (emailError) {
                console.error('Order confirmation email failed:', emailError.message);
            }
        } else {
            console.error('Order confirmation email skipped: email service is not configured or address is invalid.');
        }
        return res.status(200).json({ success: true, order_number: orderNumber, emailSent });
    } catch (error) {
        console.error('Logbook payment verification failed:', error);
        return res.status(500).json({ error: 'Payment verification failed.' });
    }
};
