// Restrict browser origins to the production site and this project's exact Vercel
// preview namespace. Never use a wildcard for preview deployments.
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

function isCourseMatePreviewOrigin(value) {
    try {
        const url = new URL(value);
        // Vercel's unique deployment URLs and branch aliases for this project
        // share this exact team namespace. This does not trust other Vercel apps.
        return url.protocol === 'https:' &&
            url.origin === value &&
            /^coursemate-tutorial-(?:[a-z0-9]+-)*matechs-projects-fd059a04\.vercel\.app$/i.test(url.hostname);
    } catch {
        return false;
    }
}

module.exports = function applyCors(req, res, methods = 'POST, OPTIONS', headers = 'Content-Type, Authorization') {
    res.setHeader('Access-Control-Allow-Methods', methods);
    res.setHeader('Access-Control-Allow-Headers', headers);
    res.setHeader('Vary', 'Origin');

    const origin = req.headers.origin;
    if (!origin) return true;

    const allowed = new Set(['https://coursemate-tutorial.vercel.app']);
    if (isCourseMatePreviewOrigin(origin)) allowed.add(origin);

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
