const nodemailer = require('nodemailer');
const { createClient } = require('@supabase/supabase-js');

const SITE_ORIGIN = 'https://coursemate-tutorial.vercel.app';
const ADMIN_EMAIL = 'coursematetutorial@gmail.com';

function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
}
function validEmail(value) {
    return typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
function getOrderLogbooks(order) {
    const codes = String(order.logbook_code || '').split(',').map(value => value.trim()).filter(Boolean);
    const names = String(order.logbook_name || '').split('|').map(value => value.trim()).filter(Boolean);
    return codes.map((code, index) => {
        const candidate = names[index] || '';
        let name = candidate;
        if (candidate.toUpperCase().startsWith(code.toUpperCase())) {
            name = candidate.slice(code.length).trim();
            if (name.startsWith('-') || name.startsWith('–') || name.startsWith(':')) name = name.slice(1).trim();
        }
        return { code, name: name || candidate || code };
    });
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
    res.setHeader('Access-Control-Allow-Origin', SITE_ORIGIN);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.headers.origin && req.headers.origin !== SITE_ORIGIN) return res.status(403).json({ error: 'Origin not allowed.' });
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    const body = req.body || {};
    try {
        const mailer = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: ADMIN_EMAIL, pass: process.env.GMAIL_APP_PASSWORD }
        });
        if (!process.env.GMAIL_APP_PASSWORD) return res.status(500).json({ error: 'Email service is not configured.' });

        if (body.type === 'feedback') {
            const name = String(body.full_name || '').trim().slice(0, 120);
            const email = String(body.email || '').trim().slice(0, 254);
            const subject = String(body.subject || '').trim().slice(0, 160);
            const message = String(body.message || '').trim().slice(0, 10000);
            if (!name || !validEmail(email) || !subject || !message) return res.status(400).json({ error: 'Please provide valid feedback details.' });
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

        if (body.type === 'order_received') {
            // Only the payment-verification API may request this receipt.
            const authorization = String(req.headers.authorization || '');
            const internalToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
            if (!internalToken || internalToken !== process.env.SUPABASE_SERVICE_ROLE_KEY) {
                return res.status(403).json({ error: 'Internal service authorization required.' });
            }
            const orderNumber = String(body.order_number || '').trim();
            if (!orderNumber || orderNumber.length > 100) return res.status(400).json({ error: 'Invalid order number.' });
            const { data: order } = await supabase.from('logbook_orders')
                .select('order_number,email,student_name,logbook_code,logbook_name,amount,status,order_received_email_sent_at')
                .eq('order_number', orderNumber).maybeSingle();
            if (!order || order.status !== 'accepted' || !validEmail(order.email)) return res.status(404).json({ error: 'Order not found.' });
            if (order.order_received_email_sent_at) return res.status(200).json({ success: true, type: 'order_received', alreadySent: true });

            const items = getOrderLogbooks(order);
            const safeName = escapeHtml(order.student_name || 'Student');
            const safeOrderNumber = escapeHtml(order.order_number);
            const itemRows = items.map(item =>
                '<tr><td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#008751;font-weight:700;white-space:nowrap;">' + escapeHtml(item.code) +
                '</td><td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#374151;">' + escapeHtml(item.name) + '</td></tr>'
            ).join('');
            const itemText = items.map(item => item.code + ' - ' + item.name).join(String.fromCharCode(10));
            const amountText = '₦' + Number(order.amount || 0).toLocaleString('en-NG');

            await mailer.sendMail({
                from: '"CourseMate Logbook" <coursematetutorial@gmail.com>',
                to: order.email,
                subject: 'Order Received - ' + order.order_number,
                text: ['Hello ' + (order.student_name || 'Student') + ',', 'Thank you for your order. We have received your request and are preparing your logbook.', '', 'Order Number: ' + order.order_number, 'Logbooks:', itemText, 'Amount Paid: ' + amountText, '', 'What’s next? Your logbook will be ready for pickup within 48 hours. We will send you another email when it is ready.', '', 'Best regards,', 'CourseMate Team'].join(String.fromCharCode(10)),
                html: '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;color:#333;">' +
                    '<div style="background:#008751;padding:22px;text-align:center;"><h1 style="color:#fff;margin:0;font-size:21px;">Order Received</h1></div>' +
                    '<div style="padding:25px;">' +
                    '<p style="font-size:15px;">Hello <strong>' + safeName + '</strong>,</p>' +
                    '<p style="color:#4b5563;font-size:15px;line-height:1.7;">Thank you for your order. We have received your request and are preparing your logbook.</p>' +
                    '<div style="background:#f9fafb;border-radius:8px;padding:16px;margin:20px 0;border-left:4px solid #008751;">' +
                    '<p style="margin:5px 0;font-size:14px;"><strong>Order Number:</strong> ' + safeOrderNumber + '</p>' +
                    '<p style="margin:12px 0 7px;font-size:14px;"><strong>Logbook(s):</strong></p>' +
                    '<table role="presentation" style="width:100%;border-collapse:collapse;background:#fff;">' + itemRows + '</table>' +
                    '<p style="margin:14px 0 3px;font-size:14px;"><strong>Amount Paid:</strong> ' + amountText + '</p></div>' +
                    '<div style="background:#fef3c7;border-radius:8px;padding:15px;margin:20px 0;">' +
                    '<p style="margin:0;font-size:14px;color:#92400e;line-height:1.6;"><strong>What’s next?</strong><br>Your logbook will be ready for pickup within 48 hours. We will send you another email when it’s ready.</p></div>' +
                    '<p style="color:#6b7280;font-size:14px;margin-top:30px;">Best regards,<br><strong>CourseMate Team</strong></p>' +
                    '</div></div>'
            });
            const sentAt = new Date().toISOString();
            const { error: stampError } = await supabase.from('logbook_orders')
                .update({ order_received_email_sent_at: sentAt })
                .eq('order_number', orderNumber).is('order_received_email_sent_at', null);
            if (stampError) console.error('Receipt was sent but sent timestamp could not be saved:', stampError);
            return res.status(200).json({ success: true, type: 'order_received', sent: true });
        }

        if (body.type === 'ready_for_pickup') {
            if (!await requireAdmin(req, supabase)) return res.status(403).json({ error: 'Administrator access required.' });
            const orderNumber = String(body.order_number || '').trim();
            if (!orderNumber || orderNumber.length > 100) return res.status(400).json({ error: 'Invalid order number.' });
            const { data: order } = await supabase.from('logbook_orders')
                .select('order_number,email,student_name,logbook_code,logbook_name,status')
                .eq('order_number', orderNumber).maybeSingle();
            if (!order || order.status !== 'ready' || !validEmail(order.email)) return res.status(404).json({ error: 'Ready order not found.' });
            const location = String(body.pickup_location || 'NOUN Ikorodu Study Centre').slice(0, 200);
            await mailer.sendMail({
                from: '"CourseMate Logbook" <coursematetutorial@gmail.com>', to: order.email,
                subject: 'Logbook Ready for Pickup - ' + order.order_number,
                text: 'Your logbook is ready for pickup at ' + location + '. Order: ' + order.order_number,
                html: '<h2>Your Logbook is Ready</h2><p>Hello ' + escapeHtml(order.student_name || 'Student') + ', your logbook is ready for pickup.</p><p><b>Order:</b> ' + escapeHtml(order.order_number) + '<br><b>Logbook:</b> ' + escapeHtml(order.logbook_code || '') + ' - ' + escapeHtml(order.logbook_name || '') + '<br><b>Pickup location:</b> ' + escapeHtml(location) + '</p>'
            });
            return res.status(200).json({ success: true, type: 'ready_for_pickup' });
        }

        if (body.type === 'instant_sale') {
            const instantId = String(body.instant_id || '').trim();
            const reference = String(body.reference || '').trim();
            if (!instantId || instantId.length > 100 || !reference || reference.length > 100) return res.status(400).json({ error: 'Invalid instant sale reference.' });
            const secret = process.env.PAYSTACK_SECRET_KEY;
            if (!secret) return res.status(500).json({ error: 'Payment verification is not configured.' });
            const { data: order } = await supabase.from('logbook_orders')
                .select('order_number,email,student_name,logbook_code,logbook_name,amount,referrer_code,payment_reference,status')
                .eq('order_number', instantId).maybeSingle();
            if (!order) return res.status(404).json({ error: 'Instant order not found.' });
            if (order.status === 'paid_instant' && order.payment_reference === reference) return res.status(200).json({ success: true, alreadyProcessed: true });
            if (order.status !== 'pending' || order.payment_reference) return res.status(409).json({ error: 'Order is not awaiting payment.' });
            const verifyResponse = await fetch('https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference), { headers: { Authorization: 'Bearer ' + secret } });
            const verify = await verifyResponse.json();
            const tx = verify && verify.data;
            if (!verifyResponse.ok || !verify.status || !tx || tx.status !== 'success' || tx.reference !== reference ||
                tx.currency !== 'NGN' || Number(tx.amount) !== Number(order.amount) * 100 ||
                !validEmail(order.email) || String(tx.customer?.email || '').toLowerCase() !== order.email.toLowerCase()) {
                return res.status(400).json({ error: 'Payment could not be verified for this order.' });
            }
            const { data: seller } = await supabase.from('sellers').select('name,email,seller_code').eq('seller_code', order.referrer_code).maybeSingle();
            if (!seller || !validEmail(seller.email)) return res.status(409).json({ error: 'Seller record is unavailable.' });
            const { data: updated, error } = await supabase.from('logbook_orders')
                .update({ payment_reference: reference, status: 'paid_instant' })
                .eq('order_number', instantId).eq('status', 'pending').is('payment_reference', null)
                .select('order_number').maybeSingle();
            if (error || !updated) return res.status(409).json({ error: 'Order payment status could not be updated.' });
            const details = 'Instant ID: ' + instantId + '\nBuyer: ' + order.student_name + ' (' + order.email + ')\nLogbook: ' + order.logbook_code + ' - ' + order.logbook_name + '\nAmount: ₦' + Number(order.amount).toLocaleString('en-NG');
            await mailer.sendMail({
                from: '"CourseMate Logbook" <coursematetutorial@gmail.com>', to: seller.email,
                subject: 'New Instant Sale - ' + instantId, text: 'Hello ' + seller.name + ', a buyer has paid for a logbook.\n' + details,
                html: '<h2>New Instant Sale</h2><p>Hello ' + escapeHtml(seller.name) + ', a buyer has paid for a logbook.</p><p>' + escapeHtml(details).replace(/\n/g, '<br>') + '</p>'
            });
            await mailer.sendMail({
                from: '"CourseMate Logbook" <coursematetutorial@gmail.com>', to: ADMIN_EMAIL,
                subject: 'Instant Sale - ' + instantId + ' via ' + seller.seller_code,
                text: 'Verified instant sale.\n' + details + '\nSeller: ' + seller.name + ' (' + seller.email + ')',
                html: '<h2>Verified Instant Sale</h2><p>' + escapeHtml(details).replace(/\n/g, '<br>') + '</p><p>Seller: ' + escapeHtml(seller.name) + ' (' + escapeHtml(seller.email) + ')</p>'
            });
            return res.status(200).json({ success: true, type: 'instant_sale' });
        }
        return res.status(400).json({ error: 'Invalid email type.' });
    } catch (error) {
        console.error('CourseMate email operation failed:', error);
        return res.status(500).json({ error: 'Email operation failed.' });
    }
};
