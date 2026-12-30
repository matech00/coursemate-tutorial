const applyCors = require('../lib/api-cors');
const nodemailer = require('nodemailer');
const { createClient } = require('@supabase/supabase-js');
const enforceRateLimit = require('../lib/api-rate-limit');

const ADMIN_EMAIL = 'coursematetutorial@gmail.com';

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}
function validEmail(value) {
    return typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function customField(metadata, name) {
    return Array.isArray(metadata?.custom_fields)
        ? metadata.custom_fields.find(field => field?.variable_name === name)?.value
        : undefined;
}
function createAdminClient() {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error('Database service is not configured.');
    return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}
async function requireAdmin(req, supabase) {
    const match = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
    if (!match) return false;
    const { data: { user }, error } = await supabase.auth.getUser(match[1]);
    if (error || !user) return false;
    const { data: admin } = await supabase.from('admins').select('role').eq('user_id', user.id).maybeSingle();
    return !!admin && ['admin', 'super_admin'].includes(admin.role);
}

module.exports = async function handler(req, res) {
    if (!applyCors(req, res, 'POST, OPTIONS', 'Content-Type, Authorization')) return res.status(403).json({ error: 'Origin not allowed.' });
if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    const body = req.body || {};
    try {
        const mailer = process.env.GMAIL_APP_PASSWORD ? nodemailer.createTransport({
            service: 'gmail',
            auth: { user: ADMIN_EMAIL, pass: process.env.GMAIL_APP_PASSWORD }
        }) : null;

        if (body.type === 'feedback') {
            if (!mailer) return res.status(500).json({ error: 'Email service is not configured.' });
            const name = String(body.full_name || '').trim().slice(0, 120);
            const email = String(body.email || '').trim().slice(0, 254);
            const subject = String(body.subject || '').trim().slice(0, 160);
            const message = String(body.message || '').trim().slice(0, 10000);
            if (!name || !validEmail(email) || !subject || !message) return res.status(400).json({ error: 'Please provide valid feedback details.' });
            if (!await enforceRateLimit(req, res, { route: 'feedback-ip', limit: 3, windowSeconds: 3600 })) return;
            if (!await enforceRateLimit(req, res, { route: 'feedback-email', identity: email.toLowerCase(), includeIp: false, limit: 3, windowSeconds: 3600 })) return;
            const safe = [name, email, subject, message].map(escapeHtml);
            await mailer.sendMail({
                from: '"CourseMate Tutorial" <coursematetutorial@gmail.com>', to: ADMIN_EMAIL, replyTo: email,
                subject: 'New CourseMate Feedback: ' + subject,
                text: 'From: ' + name + '\nEmail: ' + email + '\n\n' + message,
                html: '<h2>CourseMate Tutorial — New Feedback</h2><p><b>From:</b> ' + safe[0] + '</p><p><b>Email:</b> ' + safe[1] + '</p><h3>' + safe[2] + '</h3><p style="white-space:pre-wrap">' + safe[3] + '</p>'
            });
            return res.status(200).json({ success: true, type: 'feedback' });
        }

        const supabase = createAdminClient();

        if (body.type === 'ready_for_pickup') {
            if (!mailer) return res.status(500).json({ error: 'Email service is not configured.' });
            if (!await requireAdmin(req, supabase)) return res.status(403).json({ error: 'Administrator access required.' });
            const orderNumber = String(body.order_number || '').trim();
            if (!orderNumber || orderNumber.length > 100) return res.status(400).json({ error: 'Invalid order number.' });
            const { data: order } = await supabase.from('logbook_orders')
                .select('order_number,email,student_name,logbook_code,logbook_name,status')
                .eq('order_number', orderNumber).maybeSingle();
            if (!order || !['processing', 'ready'].includes(order.status) || !validEmail(order.email)) return res.status(404).json({ error: 'Order is not in the print-ready workflow or has no valid buyer email.' });
            const location = String(body.pickup_location || 'NOUN Ikorodu Study Centre').slice(0, 200);
            const codes = String(order.logbook_code || '').split(',').map(value => value.trim()).filter(Boolean);
            const names = String(order.logbook_name || '').split('|').map(value => value.trim()).filter(Boolean);
            const logbookLines = codes.map(code => {
                const matchingName = names.find(value => value.toUpperCase().startsWith(code.toUpperCase() + ' - '));
                return matchingName || code;
            });
            const logbookText = logbookLines.length ? logbookLines.join('\n') : 'Your purchased logbooks';
            const logbookHtml = logbookLines.length
                ? '<ul>' + logbookLines.map(value => '<li>' + escapeHtml(value) + '</li>').join('') + '</ul>'
                : '<p>Your purchased logbooks</p>';
            const info = await mailer.sendMail({
                from: '"CourseMate Logbook" <coursematetutorial@gmail.com>', to: order.email,
                subject: 'Logbooks Ready for Pickup - ' + order.order_number,
                text: 'Hello ' + (order.student_name || 'Student') + ', your logbooks are ready for pickup.\nOrder: ' + order.order_number + '\nLogbooks:\n' + logbookText + '\nPickup location: ' + location,
                html: '<h2>Your Logbooks Are Ready</h2><p>Hello ' + escapeHtml(order.student_name || 'Student') + ', your logbooks are ready for pickup.</p><p><b>Order:</b> ' + escapeHtml(order.order_number) + '</p>' + logbookHtml + '<p><b>Pickup location:</b> ' + escapeHtml(location) + '</p>'
            });
            console.info('Pickup notification accepted by SMTP', { order_number: order.order_number, messageId: info.messageId, accepted: info.accepted, rejected: info.rejected });
            if (!info.accepted || !info.accepted.some(address => address.toLowerCase() === order.email.toLowerCase())) {
                throw new Error('The email provider did not accept the customer email address.');
            }
            return res.status(200).json({ success: true, type: 'ready_for_pickup', messageId: info.messageId });
        }

        if (body.type === 'instant_sale') {
            const instantId = String(body.instant_id || '').trim();
            const reference = String(body.reference || '').trim();
            if (!/^INST-[A-F0-9]{32}$/.test(instantId) || !reference || reference.length > 100) return res.status(400).json({ error: 'Invalid instant sale reference.' });
            const secret = process.env.PAYSTACK_SECRET_KEY;
            if (!secret) return res.status(500).json({ error: 'Payment verification is not configured.' });
            const { data: order } = await supabase.from('logbook_orders')
                .select('order_number,email,student_name,logbook_code,logbook_name,amount,referrer_code,payment_reference,status,order_type')
                .eq('order_number', instantId).maybeSingle();
            if (!order || order.order_type !== 'instant') return res.status(404).json({ error: 'Instant order not found.' });
            if (order.status === 'paid_instant' && order.payment_reference === reference) return res.status(200).json({ success: true, alreadyProcessed: true });
            if (order.status !== 'pending' || order.payment_reference) return res.status(409).json({ error: 'Order is not awaiting payment.' });
            const { data: reusedReference, error: referenceError } = await supabase.from('logbook_orders')
                .select('order_number').eq('payment_reference', reference).neq('order_number', instantId).limit(1).maybeSingle();
            if (referenceError) throw referenceError;
            if (reusedReference) return res.status(409).json({ error: 'This payment reference is already linked to another order.' });
            const verifyResponse = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference), { headers: { Authorization: 'Bearer ' + secret } });
            const verify = await verifyResponse.json();
            const tx = verify && verify.data;
            if (!verifyResponse.ok || !verify.status || !tx) return res.status(502).json({ error: 'Paystack verification is temporarily unavailable. Please retry confirmation.' });
            if (tx.status !== 'success') return res.status(402).json({ error: 'Payment was not completed. You can safely try again.' });
            if (tx.reference !== reference || tx.currency !== 'NGN' || Number(tx.amount) !== Number(order.amount) * 100 ||
                String(customField(tx.metadata, 'instant_id') || '') !== instantId ||
                String(customField(tx.metadata, 'seller_code') || '') !== String(order.referrer_code || '') ||
                !validEmail(order.email) || String(tx.customer?.email || '').toLowerCase() !== order.email.toLowerCase()) {
                return res.status(400).json({ error: 'Payment could not be verified for this order.' });
            }
            const { data: updated, error } = await supabase.from('logbook_orders')
                .update({ payment_reference: reference, status: 'paid_instant' })
                .eq('order_number', instantId).eq('status', 'pending').is('payment_reference', null)
                .select('order_number').maybeSingle();
            if (error?.code === '23505') return res.status(409).json({ error: 'This payment reference is already linked to another order.' });
            if (error || !updated) return res.status(409).json({ error: 'Order payment status could not be updated.' });
            const { data: seller, error: sellerLookupError } = await supabase.from('sellers')
                .select('name,email,seller_code').eq('seller_code', order.referrer_code).maybeSingle();
            if (sellerLookupError) console.error('Instant sale seller lookup failed:', sellerLookupError.message);
            const details = 'Instant ID: ' + instantId + '\nBuyer: ' + order.student_name + ' (' + order.email + ')\nLogbook: ' + order.logbook_code + ' - ' + order.logbook_name + '\nAmount: ₦' + Number(order.amount).toLocaleString('en-NG');
            let emailSent = false;
            if (!mailer) {
                console.error('Instant sale notification skipped: email service is not configured.');
            } else {
                if (seller && validEmail(seller.email)) {
                    try {
                        await mailer.sendMail({
                            from: '"CourseMate Logbook" <coursematetutorial@gmail.com>', to: seller.email,
                            subject: 'New Instant Sale - ' + instantId,
                            text: 'Hello ' + seller.name + ', a buyer has paid for a logbook.\n' + details,
                            html: '<h2>New Instant Sale</h2><p>Hello ' + escapeHtml(seller.name) + ', a buyer has paid for a logbook.</p><p>' + escapeHtml(details).replace(/\n/g, '<br>') + '</p>'
                        });
                        emailSent = true;
                    } catch (sellerEmailError) {
                        console.error('Instant sale seller notification failed:', sellerEmailError.message);
                    }
                } else {
                    console.error('Instant sale seller notification skipped: seller record or email is unavailable.');
                }
                if (validEmail(order.email)) {
                    try {
                        await mailer.sendMail({
                            from: '"CourseMate Logbook" <coursematetutorial@gmail.com>', to: order.email,
                            subject: 'Payment Confirmed - ' + instantId,
                            text: 'Hello ' + (order.student_name || 'Customer') + ', your payment for ' + order.logbook_code + ' has been confirmed. Order: ' + instantId + '.',
                            html: '<h2>Payment Confirmed</h2><p>Hello ' + escapeHtml(order.student_name || 'Customer') + ', your payment has been confirmed.</p><p><b>Order:</b> ' + escapeHtml(instantId) + '<br><b>Logbook:</b> ' + escapeHtml(order.logbook_code) + ' - ' + escapeHtml(order.logbook_name) + '<br><b>Amount:</b> ₦' + Number(order.amount).toLocaleString('en-NG') + '</p>'
                        });
                        emailSent = true;
                    } catch (buyerEmailError) {
                        console.error('Instant sale buyer confirmation failed:', buyerEmailError.message);
                    }
                }
                if (validEmail(ADMIN_EMAIL)) {
                    try {
                        await mailer.sendMail({
                            from: '"CourseMate Logbook" <coursematetutorial@gmail.com>', to: ADMIN_EMAIL,
                            subject: 'Instant Sale - ' + instantId + ' via ' + (seller?.seller_code || order.referrer_code || 'unknown seller'),
                            text: 'Verified instant sale.\n' + details + '\nSeller: ' + (seller?.name || 'Seller record unavailable') + ' (' + (seller?.email || 'No seller email') + ')',
                            html: '<h2>Verified Instant Sale</h2><p>' + escapeHtml(details).replace(/\n/g, '<br>') + '</p><p>Seller: ' + escapeHtml(seller?.name || 'Seller record unavailable') + ' (' + escapeHtml(seller?.email || 'No seller email') + ')</p>'
                        });
                        emailSent = true;
                    } catch (adminEmailError) {
                        console.error('Instant sale admin notification failed:', adminEmailError.message);
                    }
                }
            }
            return res.status(200).json({ success: true, type: 'instant_sale', emailSent });
        }
        return res.status(400).json({ error: 'Invalid email type.' });
    } catch (error) {
        console.error('CourseMate email operation failed:', error);
        return res.status(500).json({ error: 'Email operation failed.' });
    }
};
