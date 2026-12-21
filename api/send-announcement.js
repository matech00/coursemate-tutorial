const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');

const ALLOWED_ORIGIN = 'https://coursemate-tutorial.vercel.app';
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Vary', 'Origin');

    if (req.headers.origin && req.headers.origin !== ALLOWED_ORIGIN) return res.status(403).json({ error: 'Origin not allowed' });
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    try {
        const tokenMatch = (req.headers.authorization || '').match(/^Bearer\\s+(.+)$/i);
        if (!tokenMatch) return res.status(401).json({ error: 'Authentication required' });

        const { title, message } = req.body || {};
        if (typeof title !== 'string' || typeof message !== 'string' || !title.trim() || !message.trim() || title.length > 180 || message.length > 10000) {
            return res.status(400).json({ error: 'A title (max 180 characters) and message (max 10,000 characters) are required' });
        }

        const supabaseUrl = process.env.SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
        if (!supabaseUrl || !serviceKey || !gmailAppPassword) {
            console.error('Announcement email server configuration is missing');
            return res.status(500).json({ error: 'Server configuration missing' });
        }

        const adminClient = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
        const { data: authData, error: authError } = await adminClient.auth.getUser(tokenMatch[1]);
        if (authError || !authData?.user) return res.status(401).json({ error: 'Invalid or expired session' });

        const { data: actor, error: actorError } = await adminClient.from('admins').select('role').eq('user_id', authData.user.id).maybeSingle();
        if (actorError || !['admin', 'super_admin'].includes(actor?.role)) return res.status(403).json({ error: 'Administrator access required' });

        const { data: students, error: studentsError } = await adminClient.from('students').select('email').not('email', 'is', null).limit(1000);
        if (studentsError) {
            console.error('Announcement recipient lookup failed:', studentsError);
            return res.status(500).json({ error: 'Could not load announcement recipients' });
        }

        const recipients = [...new Set((students || []).map(s => String(s.email || '').trim().toLowerCase()).filter(email => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)))];
        const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: 'coursematetutorial@gmail.com', pass: gmailAppPassword } });
        const safeTitle = escapeHtml(title.trim());
        const safeMessage = escapeHtml(message.trim()).replace(/\\r?\\n/g, '<br>');
        let sentCount = 0;
        let failedCount = 0;

        for (const email of recipients) {
            try {
                await transporter.sendMail({
                    from: '"CourseMate Tutorial" <coursematetutorial@gmail.com>',
                    to: email,
                    subject: title.trim(),
                    html: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px">
                        <h2 style="color:#008751">CourseMate Tutorial</h2>
                        <p style="font-weight:600;color:#374151">${safeTitle}</p>
                        <div style="color:#4b5563;line-height:1.7">${safeMessage}</div>
                        <hr style="border:0;border-top:1px solid #e5e7eb;margin-top:24px">
                        <p style="font-size:12px;color:#9ca3af">CourseMate Tutorial announcement</p>
                    </div>`
                });
                sentCount++;
            } catch (error) {
                failedCount++;
                console.error('Announcement email failed for recipient:', email, error?.message);
            }
        }

        return res.status(200).json({ success: true, recipientCount: recipients.length, sentCount, failedCount });
    } catch (error) {
        console.error('Announcement email error:', error);
        return res.status(500).json({ error: 'Unexpected server error' });
    }
};
