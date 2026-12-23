module.exports = async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    try {
        const nodemailer = require('nodemailer');
        const supabase = require('@supabase/supabase-js');
        return res.status(200).json({
            ok: true,
            node: process.version,
            nodemailerLoaded: typeof nodemailer.createTransport === 'function',
            supabaseLoaded: typeof supabase.createClient === 'function'
        });
    } catch (error) {
        console.error('Dependency load diagnostic failed:', error && error.stack ? error.stack : error);
        return res.status(500).json({
            ok: false,
            node: process.version,
            error: String(error && error.message || error)
        });
    }
};
