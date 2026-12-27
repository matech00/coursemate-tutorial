const applyCors = require('../lib/api-cors');
const { createClient } = require('@supabase/supabase-js');


function send(res, status, body) {
    return res.status(status).json(body);
}

module.exports = async function handler(req, res) {
    if (!applyCors(req, res, 'POST, OPTIONS', 'Content-Type, Authorization')) return res.status(403).json({ error: 'Origin not allowed.' });
if (req.method === 'OPTIONS') return res.status(204).end();
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST, OPTIONS');
        return send(res, 405, { error: 'Method not allowed' });
    }

    const tokenMatch = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
    if (!tokenMatch) return send(res, 401, { error: 'Authentication required' });

    const { phone, department, program, level, enrollment_source } = req.body || {};
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanDepartment = typeof department === 'string' ? department.trim() : '';
    const cleanProgram = typeof program === 'string' ? program.trim() : '';
    const cleanLevel = typeof level === 'string' ? level.trim() : '';
    if (!cleanPhone || cleanPhone.length > 40 ||
        !cleanDepartment || cleanDepartment.length > 160 ||
        !cleanProgram || cleanProgram.length > 160 ||
        !['100L', '200L', '300L', '400L', '500L'].includes(cleanLevel)) {
        return send(res, 400, { error: 'Please provide a valid phone number, department, program and level.' });
    }

    const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env;
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
        console.error('Student profile API is not configured.');
        return send(res, 500, { error: 'Profile service is temporarily unavailable.' });
    }

    // Validate the user's JWT with the project's public client. Use the service-role
    // client only for the protected database write after identity is confirmed.
    const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { autoRefreshToken: false, persistSession: false }
    });
    const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
        auth: { autoRefreshToken: false, persistSession: false }
    });

    try {
        const { data: authData, error: authError } = await authClient.auth.getUser(tokenMatch[1]);
        const user = authData?.user;
        if (authError || !user) {
            console.error('Student profile authentication rejected:', authError?.code || authError?.message || 'No user returned');
            return send(res, 401, { error: 'Your session is invalid or has expired. Please sign in again.' });
        }
        if (!user.email) return send(res, 400, { error: 'Your account must have a verified email address.' });

        const { data: existing, error: lookupError } = await db
            .from('students')
            .select('id, payment_status, is_tutorial_student')
            .eq('user_id', user.id)
            .maybeSingle();
        if (lookupError) throw lookupError;

        // Only Google OAuth onboarding or an authenticated logbook buyer
        // explicitly converting to tutorial enrollment may use this endpoint.
        const isGoogleUser = user.app_metadata?.provider === 'google';
        const isNewGoogleOnboarding = isGoogleUser && !existing;
        const isGoogleTutorialProfileCompletion = isGoogleUser && existing?.is_tutorial_student === true;
        const isLogbookBuyerEnrollment = existing?.is_tutorial_student === false && enrollment_source === 'tutorial';
        if (!isNewGoogleOnboarding && !isGoogleTutorialProfileCompletion && !isLogbookBuyerEnrollment) {
            return send(res, 403, { error: 'Complete Profile is available for Google sign-up or existing logbook buyers enrolling in the tutorial.' });
        }

        if (existing) {
            const update = {
                phone: cleanPhone,
                department: cleanDepartment,
                program: cleanProgram,
                level: cleanLevel,
                is_tutorial_student: true,
            };
            // Converting a logbook-only account into a tutorial student starts
            // tutorial enrollment at the pending-payment stage. Preserve payment
            // status for existing tutorial students who are only completing details.
            if (existing.is_tutorial_student !== true) {
                update.payment_status = 'pending';
            }
            const { error: updateError } = await db
                .from('students')
                .update(update)
                .eq('id', existing.id)
                .eq('user_id', user.id);
            if (updateError) throw updateError;
        } else {
            const { error: insertError } = await db.from('students').insert({
                user_id: user.id,
                full_name: user.user_metadata?.full_name || user.email.split('@')[0] || 'Student',
                email: user.email,
                phone: cleanPhone,
                department: cleanDepartment,
                program: cleanProgram,
                level: cleanLevel,
                payment_status: 'pending',
                is_tutorial_student: true
            });
            if (insertError) throw insertError;
        }

        return send(res, 200, { success: true });
    } catch (error) {
        console.error('Student profile save failed:', error.message);
        return send(res, 500, { error: 'Could not save your profile. Please try again.' });
    }
};
