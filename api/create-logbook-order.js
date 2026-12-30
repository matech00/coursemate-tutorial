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
        if (!await enforceRateLimit(req, res, { route: 'create-logbook-order-ip', limit: 30, windowSeconds: 600 })) return;
        if (!await enforceRateLimit(req, res, { route: 'create-logbook-order-email', identity: email, includeIp: false, limit: 10, windowSeconds: 600 })) return;

        let requestedItems;
        if (type === 'instant') requestedItems = [{ code: clean(body.logbook_code, 40), quantity: 1 }];
        else if (Array.isArray(body.logbook_items)) requestedItems = body.logbook_items.map(item => ({ code: clean(item?.code, 40), quantity: Number(item?.quantity) }));
        else if (Array.isArray(body.logbook_codes)) requestedItems = body.logbook_codes.map(code => ({ code: clean(code, 40), quantity: 1 }));
        else requestedItems = [];
        const distinctCodes = requestedItems.map(item => item.code.trim().toUpperCase());
        const totalQuantity = requestedItems.reduce((sum, item) => sum + item.quantity, 0);
        if (!requestedItems.length || requestedItems.length > 20 || distinctCodes.some(code => !code) ||
            new Set(distinctCodes).size !== distinctCodes.length ||
            requestedItems.some(item => !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 20) ||
            !Number.isInteger(totalQuantity) || totalQuantity > 20) {
            return res.status(400).json({ error: 'Select logbooks with quantities totalling between 1 and 20 copies.' });
        }
        const { data: books, error: booksError } = await db.from('logbooks')
            .select('code,name,price');
        if (booksError) {
            console.error('Logbook catalogue validation failed:', booksError.message);
            return res.status(503).json({ error: 'We could not verify the logbook catalogue. Please refresh and try again.' });
        }
        const availableCodes = new Set((books || []).map(book => String(book.code).trim().toUpperCase()));
        const unavailableCodes = distinctCodes.filter(code => !availableCodes.has(code.trim().toUpperCase()));
        if (unavailableCodes.length) {
            return res.status(400).json({
                error: 'These selected logbooks are not currently available: ' + unavailableCodes.join(', ') + '. Refresh the shop and update your cart.',
                unavailable_codes: unavailableCodes
            });
        }
        const catalogueByCode = new Map((books || []).map(book => [String(book.code).trim().toUpperCase(), book]));
        const orderedItems = requestedItems.map(item => ({ book: catalogueByCode.get(item.code.trim().toUpperCase()), quantity: item.quantity }));
        if (orderedItems.some(item => !item.book || !Number.isFinite(Number(item.book.price)))) return res.status(400).json({ error: 'One or more selected logbooks are unavailable.' });
        const expandedBooks = orderedItems.flatMap(item => Array(item.quantity).fill(item.book));
        const amount = orderedItems.reduce((sum, item) => sum + Number(item.book.price) * item.quantity, 0);
        if (!Number.isSafeInteger(amount) || amount <= 0) return res.status(400).json({ error: 'Invalid order amount.' });

        const matricNumber = type === 'normal' ? clean(body.matric_number, 30).toUpperCase() : '';
        const phone = clean(body.phone, 30);
        const programme = clean(body.programme, 120);
        const level = clean(body.level, 40);
        if (type === 'normal') {
            const missing = [];
            if (!matricNumber) missing.push('matric number');
            if (!phone) missing.push('phone number');
            if (!programme) missing.push('programme');
            if (!level) missing.push('level');
            if (missing.length) {
                return res.status(400).json({
                    error: 'Please provide your ' + missing.join(', ') + '.',
                    missing_fields: missing
                });
            }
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
            logbook_code: expandedBooks.map(book => book.code).join(', '),
            logbook_name: type === 'instant' ? expandedBooks[0].name : expandedBooks.map(book => book.code + ' - ' + book.name).join(' | '),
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
        const secret = process.env.PAYSTACK_SECRET_KEY;
        if (!secret) {
            await db.from('logbook_orders').delete().eq('order_number', orderNumber);
            return res.status(500).json({ error: 'Payment service is not configured.' });
        }

        const customFields = type === 'instant'
            ? [
                { display_name: 'Instant ID', variable_name: 'instant_id', value: orderNumber },
                { display_name: 'Seller', variable_name: 'seller_code', value: sellerCode }
            ]
            : [
                { display_name: 'Order Number', variable_name: 'order_number', value: orderNumber },
                { display_name: 'Items', variable_name: 'items', value: created.logbook_code }
            ];

        const callbackUrl = new URL('/student/logbook/payment-callback.html', req.headers.origin || 'https://coursemate-tutorial.vercel.app');
        callbackUrl.searchParams.set('type', type);
        callbackUrl.searchParams.set('order', orderNumber);

        let paystackResponse;
        try {
            const initializeResponse = await fetch('https://api.paystack.co/transaction/initialize', {
                method: 'POST',
                headers: {
                    Authorization: 'Bearer ' + secret,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    email: created.email,
                    amount: String(Number(created.amount) * 100),
                    currency: 'NGN',
                    reference: orderNumber,
                    callback_url: callbackUrl.toString(),
                    metadata: { custom_fields: customFields }
                })
            });
            paystackResponse = await initializeResponse.json();
            if (!initializeResponse.ok || !paystackResponse?.status || !paystackResponse?.data?.access_code) {
                throw new Error(paystackResponse?.message || 'Paystack could not initialize this transaction.');
            }
        } catch (paymentError) {
            console.error('Paystack transaction initialization failed:', paymentError.message);
            const { error: deleteError } = await db.from('logbook_orders').delete().eq('order_number', orderNumber);
            if (deleteError) console.error('Could not remove uninitialized order:', deleteError.message);
            return res.status(502).json({ error: 'We could not start the payment. Please try again.' });
        }

        return res.status(201).json({
            success: true,
            order: created,
            access_code: paystackResponse.data.access_code,
            reference: paystackResponse.data.reference
        });
    } catch (error) {
        console.error('Create logbook order failed:', error);
        return res.status(500).json({ error: 'Order creation failed.' });
    }
};
