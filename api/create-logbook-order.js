const applyCors = require('../lib/api-cors');
const { createClient } = require('@supabase/supabase-js');
const { randomUUID } = require('crypto');
const enforceRateLimit = require('../lib/api-rate-limit');

const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
const clean = (value, max) => String(value == null ? '' : value).trim().slice(0, max);

module.exports = async function handler(req, res) {
    if (!applyCors(req, res, 'GET, POST, OPTIONS', 'Content-Type, Authorization')) return res.status(403).json({ error: 'Origin not allowed.' });
if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'GET' && req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

    try {
        const url = process.env.SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!url || !key) return res.status(500).json({ error: 'Order service is not configured.' });
        const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
        if (req.method === 'GET') {
            const { data: sellers, error: sellersError } = await db.from('sellers')
                .select('seller_code,name').order('name');
            if (sellersError) {
                console.error('Seller directory lookup failed:', sellersError.message);
                return res.status(500).json({ error: 'Could not load sellers.' });
            }
            return res.status(200).json({ success: true, sellers: sellers || [] });
        }
        const body = req.body || {};
        const type = body.order_type === 'instant' ? 'instant' : body.order_type === 'normal' ? 'normal' : '';
        if (!type) return res.status(400).json({ error: 'Invalid order type.' });

        const studentName = clean(body.student_name, 120);
        const email = clean(body.email, 254).toLowerCase();
        if (!studentName || !validEmail(email)) return res.status(400).json({ error: 'Enter a valid name and email address.' });
        if (!await enforceRateLimit(req, res, { route: 'create-logbook-order-ip', limit: 5, windowSeconds: 600 })) return;
        if (!await enforceRateLimit(req, res, { route: 'create-logbook-order-email', identity: email, includeIp: false, limit: 3, windowSeconds: 600 })) return;

        const codes = type === 'instant'
            ? [clean(body.logbook_code, 40)]
            : Array.isArray(body.logbook_codes) ? body.logbook_codes.map(code => clean(code, 40)) : [];
        if (!codes.length || codes.length > 20 || codes.some(code => !code) || new Set(codes).size !== codes.length) {
            return res.status(400).json({ error: 'Select between 1 and 20 valid logbooks.' });
        }

        const { data: books, error: booksError } = await db.from('logbooks')
            .select('code,name,price').in('code', codes);
        if (booksError || !books || books.length !== codes.length) return res.status(400).json({ error: 'One or more selected logbooks are unavailable.' });
        const orderedBooks = codes.map(code => books.find(book => book.code === code));
        const amount = orderedBooks.reduce((sum, book) => sum + Number(book.price), 0);
        if (!Number.isSafeInteger(amount) || amount <= 0) return res.status(400).json({ error: 'Invalid order amount.' });

        const matricNumber = type === 'normal' ? clean(body.matric_number, 30).toUpperCase() : '';
        const phone = clean(body.phone, 30);
        const programme = clean(body.programme, 120);
        const level = clean(body.level, 40);
        if (type === 'normal' && (!/^NOU\d{9}$/.test(matricNumber) || !phone || !programme || !level)) {
            return res.status(400).json({ error: 'Complete the required student and programme details.' });
        }

        let sellerCode = null;
        if (type === 'instant') {
            const requestedCode = clean(body.seller_code, 40);
            if (!requestedCode) return res.status(400).json({ error: 'Select a valid seller.' });
            const { data: seller, error: sellerError } = await db.from('sellers')
                .select('seller_code').eq('seller_code', requestedCode).maybeSingle();
            if (sellerError || !seller) return res.status(400).json({ error: 'Selected seller is unavailable.' });
            sellerCode = seller.seller_code;
        }

        const orderNumber = (type === 'instant' ? 'INST-' : 'CMT-') + randomUUID().replace(/-/g, '').toUpperCase();
        const now = new Date();
        const order = {
            order_number: orderNumber,
            student_name: studentName,
            email,
            matric_number: matricNumber,
            phone: type === 'normal' ? phone : '',
            department: type === 'normal' ? clean(body.department, 120) : '',
            programme,
            level,
            student_group: type === 'normal' ? clean(body.student_group, 80) : '',
            study_centre: type === 'normal' ? clean(body.study_centre, 120) : '',
            logbook_code: orderedBooks.map(book => book.code).join(', '),
            logbook_name: type === 'instant' ? orderedBooks[0].name : orderedBooks.map(book => book.code + ' - ' + book.name).join(' | '),
            amount,
            order_date: now.toISOString(),
            delivery_date: type === 'normal' ? new Date(now.getTime() + 48 * 60 * 60 * 1000).toISOString() : null,
            status: 'pending',
            referrer_code: sellerCode,
            order_type: type
        };

        const { data: created, error: insertError } = await db.from('logbook_orders')
            .insert(order).select('order_number,amount,student_name,email,logbook_code,logbook_name,order_date,delivery_date,referrer_code,order_type').single();
        if (insertError || !created) {
            console.error('Logbook order creation failed:', insertError?.message || 'No row returned');
            return res.status(500).json({ error: 'Could not create the order. Please try again.' });
        }
        return res.status(201).json({ success: true, order: created });
    } catch (error) {
        console.error('Create logbook order failed:', error);
        return res.status(500).json({ error: 'Order creation failed.' });
    }
};
