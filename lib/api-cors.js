// Restrict browser origins to the production site and the exact Vercel deployment
// domains supplied by the platform. Never use a wildcard for preview deployments.
function deploymentOrigin(value) {
    if (typeof value !== 'string' || !value.trim()) return null;
    try {
        const candidate = value.includes('://') ? value : 'https://' + value;
        const url = new URL(candidate);
        if (url.protocol !== 'https:' || url.username || url.password ||
            url.pathname !== '/' || url.search || url.hash) return null;
        return url.origin;
    } catch {
        return null;
    }
}

module.exports = function applyCors(req, res, methods = 'POST, OPTIONS', headers = 'Content-Type, Authorization') {
    res.setHeader('Access-Control-Allow-Methods', methods);
    res.setHeader('Access-Control-Allow-Headers', headers);
    res.setHeader('Vary', 'Origin');

    const origin = req.headers.origin;
    if (!origin) return true;

    const allowed = new Set(['https://coursemate-tutorial.vercel.app']);
    for (const key of ['VERCEL_URL', 'VERCEL_BRANCH_URL', 'VERCEL_PROJECT_PRODUCTION_URL']) {
        const candidate = deploymentOrigin(process.env[key]);
        if (candidate) allowed.add(candidate);
    }
    if (!process.env.VERCEL_ENV && process.env.NODE_ENV !== 'production') {
        allowed.add('http://localhost:5173');
        allowed.add('http://127.0.0.1:5173');
    }

    if (!allowed.has(origin)) return false;
    res.setHeader('Access-Control-Allow-Origin', origin);
    return true;
};
