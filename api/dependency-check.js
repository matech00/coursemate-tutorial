module.exports = async function handler(req, res) {
    if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
    try {
        const helper = require('nodemailer/lib/shared/objects');
        const nodemailer = require('nodemailer');
        return res.status(200).json({
            ok: true,
            node: process.version,
            helperLoaded: typeof helper.isProtoKey === 'function',
            nodemailerLoaded: typeof nodemailer.createTransport === 'function'
        });
    } catch (error) {
        console.error('Dependency check failed:', error && error.stack ? error.stack : error);
        return res.status(500).json({ ok: false, node: process.version, error: String(error && error.message || error) });
    }
};
