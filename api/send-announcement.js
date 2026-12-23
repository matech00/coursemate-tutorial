const { createClient } = require('@supabase/supabase-js');
require('nodemailer/lib/shared/objects'); // Ensure Vercel traces Nodemailer's shared runtime helper.\nconst nodemailer = require('nodemailer');

const ALLOWED_ORIGIN = 'https://coursemate-tutorial.vercel.app';
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[ch]));
const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Vary', 'Origin');

    if (req.headers.origin && req.headers.origin !== ALLOWED_ORIGIN) return res.status(403).json({ error: 'Origin not allowed' });
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    try {
        const tokenMatch = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
        if (!tokenMatch) return res.status(401).json({ error: 'Authentication required' });

        const { title, message, expires_at, send_email } = req.body || {};
        if (typeof title !== 'string' || typeof message !== 'string' ||
            !title.trim() || !message.trim() || title.length > 180 || message.length > 10000 ||
            (expires_at && !Number.isFinite(Date.parse(expires_at)))) {
            return res.status(400).json({ error: 'Provide a valid title, message and optional expiry date' });
        }

        const supabaseUrl = process.env.SUPABASE_URL;
        const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!supabaseUrl || !serviceKey) return res.status(500).json({ error: 'Server configuration missing' });
        const db = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });

        const { data: authData, error: authError } = await db.auth.getUser(tokenMatch[1]);
        if (authError || !authData?.user) return res.status(401).json({ error: 'Invalid or expired session' });
        const { data: actor, error: actorError } = await db.from('admins')
            .select('role').eq('user_id', authData.user.id).maybeSingle();
        if (actorError || !['admin', 'super_admin'].includes(actor?.role)) {
            return res.status(403).json({ error: 'Administrator access required' });
        }

        const { data: students, error: studentsError } = await db.from('students')
            .select('user_id,email').not('user_id', 'is', null).limit(1001);
        if (studentsError) throw studentsError;
        if ((students || []).length > 1000) return res.status(413).json({ error: 'Student notification batch exceeds the safe limit. Contact support.' });

        const { data: announcement, error: announcementError } = await db.from('announcements').insert({
            title: title.trim(),
            message: message.trim(),
            expires_at: expires_at || null,
            send_email: !!send_email,
            sent_by: authData.user.id
        }).select('id').single();
        if (announcementError || !announcement) throw announcementError || new Error('Announcement could not be saved');

        const notificationRows = (students || []).map(student => ({
            user_id: student.user_id,
            title: '📢 ' + title.trim(),
            message: message.trim(),
            type: 'announcement',
            link: '/student/dashboard.html'
        }));
        let notificationCount = 0;
        let notificationFailed = false;
        if (notificationRows.length) {
            const { error } = await db.from('notifications').insert(notificationRows);
            if (error) {
                notificationFailed = true;
                console.error('Announcement notification insert failed:', error.message);
            } else {
                notificationCount = notificationRows.length;
            }
        }

        let emailCount = 0;
        let emailFailed = false;
        const recipients = [...new Set((students || []).map(s => String(s.email || '').trim().toLowerCase()).filter(validEmail))];
        if (send_email && recipients.length) {
            const password = process.env.GMAIL_APP_PASSWORD;
            if (!password) {
                emailFailed = true;
            } else {
                const transporter = nodemailer.createTransport({
                    service: 'gmail',
                    auth: { user: 'coursematetutorial@gmail.com', pass: password }
                });
                const safeTitle = escapeHtml(title.trim());
                const safeMessage = escapeHtml(message.trim()).replace(/\r?\n/g, '<br>');
                const results = await Promise.allSettled(recipients.map(email => transporter.sendMail({
                    from: '"CourseMate Tutorial" <coursematetutorial@gmail.com>',
                    to: email,
                    subject: title.trim(),
                    html: '<div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px">' +
                        '<h2 style="color:#008751">CourseMate Tutorial</h2><p style="font-weight:600;color:#374151">' +
                        safeTitle + '</p><div style="color:#4b5563;line-height:1.7">' + safeMessage +
                        '</div><hr style="border:0;border-top:1px solid #e5e7eb;margin-top:24px">' +
                        '<p style="font-size:12px;color:#9ca3af">CourseMate Tutorial announcement</p></div>'
                })));
                emailCount = results.filter(result => result.status === 'fulfilled').length;
                emailFailed = emailCount !== recipients.length;
            }
        }

        return res.status(200).json({
            success: true,
            studentCount: (students || []).length,
            notificationCount,
            notificationFailed,
            emailCount,
            emailRecipientCount: send_email ? recipients.length : 0,
            emailFailed
        });
    } catch (error) {
        console.error('Announcement operation failed:', error);
        return res.status(500).json({ error: 'Could not complete the announcement operation' });
    }
};
