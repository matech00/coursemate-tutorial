const { createClient } = require('@supabase/supabase-js');
const nodemailer = require('nodemailer');

const ALLOWED_ORIGIN = 'https://coursemate-tutorial.vercel.app';

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Vary', 'Origin');

    if (req.headers.origin && req.headers.origin !== ALLOWED_ORIGIN) return res.status(403).json({ error: 'Origin not allowed' });
    if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    try {
        const tokenMatch = (req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
        if (!tokenMatch) return res.status(401).json({ error: 'Authentication required' });
        const { session_date } = req.body || {};
        if (!/^\d{4}-\d{2}-\d{2}$/.test(session_date || '')) return res.status(400).json({ error: 'A valid session_date is required' });
        const parsedSessionDate = new Date(`${session_date}T00:00:00.000Z`);
        if (Number.isNaN(parsedSessionDate.getTime()) || parsedSessionDate.toISOString().slice(0, 10) !== session_date) {
            return res.status(400).json({ error: 'A valid session_date is required' });
        }

        const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GMAIL_APP_PASSWORD } = process.env;
        if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !GMAIL_APP_PASSWORD) return res.status(500).json({ error: 'Email service is not configured' });

        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
        const { data: authData, error: authError } = await supabase.auth.getUser(tokenMatch[1]);
        if (authError || !authData.user) return res.status(401).json({ error: 'Invalid session' });

        const { data: admin, error: adminError } = await supabase.from('admins').select('role').eq('user_id', authData.user.id).maybeSingle();
        if (adminError || !admin || !['admin', 'super_admin'].includes(admin.role)) return res.status(403).json({ error: 'Admin access required' });

        const { data: students, error: studentsError } = await supabase.from('students').select('id, full_name, email, student_id').in('payment_status', ['paid', 'monthly_active']).not('email', 'is', null);
        if (studentsError) throw studentsError;
        const { data: attendance, error: attendanceError } = await supabase.from('attendance').select('student_id').eq('session_date', session_date);
        if (attendanceError) throw attendanceError;

        const attended = new Set((attendance || []).map(row => row.student_id));
        const absent = (students || []).filter(student => !attended.has(student.id) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(student.email || ''));
        if (absent.length > 300) return res.status(413).json({ error: 'Absent-student email batch exceeds the safe limit. Contact support.' });

        const escapeHtml = value => String(value ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
        const transporter = nodemailer.createTransport({ service: 'gmail', auth: { user: 'coursematetutorial@gmail.com', pass: GMAIL_APP_PASSWORD } });
        const results = await Promise.allSettled(absent.map(student => transporter.sendMail({
            from: '"CourseMate Tutorial" <coursematetutorial@gmail.com>',
            to: student.email,
            subject: 'Attendance Notice - CourseMate Tutorial',
            html: '<p>Hello ' + escapeHtml(student.full_name || 'Student') + ',</p><p>Our attendance record shows that you were absent from the tutorial session on ' + escapeHtml(session_date) + '.</p><p>If you believe this is an error, please contact the CourseMate team.</p>'
        })));
        const emailsSent = results.filter(result => result.status === 'fulfilled').length;
        return res.status(200).json({ success: true, emails_sent: emailsSent, absent_count: absent.length, failed_count: absent.length - emailsSent });
    } catch (error) {
        console.error('Attendance notification error:', error);
        return res.status(500).json({ error: 'Unable to send attendance notifications' });
    }
};
