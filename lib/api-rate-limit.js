const { createHmac } = require('crypto');
const net = require('net');
const { createClient } = require('@supabase/supabase-js');

function getTrustedClientIp(req) {
    const value = req.headers['x-vercel-forwarded-for'];
    if (typeof value !== 'string') return null;
    const ip = value.trim();
    return net.isIP(ip) ? ip : null;
}

async function enforceRateLimit(req, res, { route, identity = '', includeIp = true, limit, windowSeconds }) {
    try {
        const secret = process.env.RATE_LIMIT_SECRET;
        const url = process.env.SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const ip = getTrustedClientIp(req);
        if (!secret || !url || !serviceKey || !ip) {
            res.setHeader('Cache-Control', 'no-store');
            res.status(503).json({ error: 'This service is temporarily unavailable. Please try again shortly.' });
            return false;
        }

        const identityHash = createHmac('sha256', secret)
            .update(JSON.stringify([route, includeIp ? ip : null, identity]))
            .digest('hex');
        const db = createClient(url, serviceKey, {
            auth: { persistSession: false, autoRefreshToken: false }
        });
        const { data, error } = await db.rpc('consume_api_rate_limit', {
            p_route: route,
            p_identity_hash: identityHash,
            p_window_seconds: windowSeconds,
            p_limit: limit
        });
        if (error) throw error;
        const result = Array.isArray(data) ? data[0] : data;
        if (!result || typeof result.allowed !== 'boolean') throw new Error('Rate limiter returned an invalid response.');

        res.setHeader('Cache-Control', 'no-store');
        if (!result.allowed) {
            res.setHeader('Retry-After', String(Math.max(1, Number(result.retry_after) || 1)));
            res.status(429).json({ error: 'Too many requests. Please wait before trying again.' });
            return false;
        }
        return true;
    } catch (error) {
        console.error('Guest API rate limiter unavailable:', error?.message || 'Unknown error');
        res.setHeader('Cache-Control', 'no-store');
        res.status(503).json({ error: 'This service is temporarily unavailable. Please try again shortly.' });
        return false;
    }
}

module.exports = enforceRateLimit;
