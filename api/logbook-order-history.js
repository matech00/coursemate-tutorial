const applyCors = require('../lib/api-cors');
const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');
const { createHmac, randomInt, randomBytes, timingSafeEqual } = require('crypto');
const enforceRateLimit = require('../lib/api-rate-limit');

const FROM = '"CourseMate Logbook" <coursematetutorial@gmail.com>';
const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const hmac = (secret, value) => createHmac('sha256', secret).update(value).digest('hex');
const safeEqual = (a, b) => {
    const left = Buffer.from(String(a || ''), 'hex');
    const right = Buffer.from(String(b || ''), 'hex');
    return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
};
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const decode = value => JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));

module.exports = async function handler(req, res) {
    if (!applyCors(req, res, 'POST, OPTIONS', 'Content-Type')) return res.status(403).json({ error: 'Origin not allowed.' });
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
    res.setHeader('Cache-Control', 'no-store');

    try {
        const secret = process.env.RATE_LIMIT_SECRET;
        const url = process.env.SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!secret || !url || !serviceKey || !process.env.GMAIL_APP_PASSWORD) {
            return res.status(503).json({ error: 'Order history verification is temporarily unavailable.' });
        }
        const email = String(req.body?.email || '').trim().toLowerCase();
        const action = String(req.body?.action || '');
        if (!validEmail(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
        const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

        if (action === 'request_code') {
            if (!await enforceRateLimit(req, res, { route: 'logbook-history-code-ip', limit: 3, windowSeconds: 600 })) return;
            if (!await enforceRateLimit(req, res, { route: 'logbook-history-code-email', identity: email, includeIp: false, limit: 3, windowSeconds: 600 })) return;
            const { count, error } = await db.from('logbook_orders').select('order_number', { count: 'exact', head: true }).eq('email', email);
            if (error) throw error;
            if (count > 0) {
                const code = String(randomInt(0, 1000000)).padStart(6, '0');
                const nonce = randomBytes(16).toString('hex');
                const expiresAt = Date.now() + 10 * 60 * 1000;
                const codeHash = hmac(secret, email + ':' + code + ':' + nonce);
                const payload = encode({ email, nonce, codeHash, expiresAt });
                const challenge = payload + '.' + hmac(secret, payload);
                const mailer = nodemailer.createTransport({
                    service: 'gmail',
                    auth: { user: 'coursematetutorial@gmail.com', pass: process.env.GMAIL_APP_PASSWORD }
                });
                await mailer.sendMail({
                    from: FROM, to: email, subject: 'Your CourseMate order history verification code',
                    text: 'Your CourseMate verification code is ' + code + '. It expires in 10 minutes. If you did not request this, you can ignore this email.',
                    html: '<p>Your CourseMate verification code is:</p><p style="font-size:28px;font-weight:700;letter-spacing:6px">' + code + '</p><p>This code expires in 10 minutes. If you did not request it, ignore this email.</p>'
                });
                return res.status(200).json({ success: true, challenge, message: 'If orders exist for that email, a verification code has been sent.' });
            }
            return res.status(200).json({ success: true, challenge: null, message: 'If orders exist for that email, a verification code has been sent.' });
        }

        if (action === 'verify_code') {
            if (!await enforceRateLimit(req, res, { route: 'logbook-history-verify-ip', limit: 10, windowSeconds: 600 })) return;
            if (!await enforceRateLimit(req, res, { route: 'logbook-history-verify-email', identity: email, includeIp: false, limit: 10, windowSeconds: 600 })) return;
            const code = String(req.body?.code || '').trim();
            const challenge = String(req.body?.challenge || '');
            if (!/^\d{6}$/.test(code) || challenge.length > 3000 || !challenge.includes('.')) {
                return res.status(400).json({ error: 'Enter the six-digit code sent to your email.' });
            }
            const [payload, signature] = challenge.split('.');
            if (!safeEqual(signature, hmac(secret, payload))) return res.status(400).json({ error: 'Verification failed. Request a new code.' });
            let data;
            try { data = decode(payload); } catch { return res.status(400).json({ error: 'Verification failed. Request a new code.' }); }
            if (data.email !== email || !/^[a-f0-9]{32}$/.test(data.nonce || '') ||
                !Number.isFinite(data.expiresAt) || Date.now() > data.expiresAt ||
                !safeEqual(data.codeHash, hmac(secret, email + ':' + code + ':' + data.nonce))) {
                return res.status(400).json({ error: 'The code is invalid or has expired. Request a new code.' });
            }
            // Consume each signed challenge exactly once. The long fixed window makes the
            // nonce unique across its entire 10-minute lifetime without adding a DB table.
            if (!await enforceRateLimit(req, res, {
                route: 'logbook-history-challenge-once',
                identity: data.nonce,
                includeIp: false,
                limit: 1,
                windowSeconds: 2147483647
            })) return;
            const { data: orders, error } = await db.from('logbook_orders')
                .select('order_number,student_name,matric_number,level,student_group,logbook_code,logbook_name,amount,status,order_date,referrer_code')
                .eq('email', email).order('order_date', { ascending: false }).limit(1000);
            if (error) throw error;
            return res.status(200).json({ success: true, orders: orders || [] });
        }
        return res.status(400).json({ error: 'Invalid request.' });
    } catch (error) {
        console.error('Logbook order history request failed:', error?.message || 'Unknown error');
        return res.status(500).json({ error: 'Could not retrieve order history. Please try again.' });
    }
};
