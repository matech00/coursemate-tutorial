const { createClient } = require('@supabase/supabase-js');

function send(res, status, body) {
  return res.status(status).json(body);
}

const customField = (metadata, name) => Array.isArray(metadata?.custom_fields)
  ? metadata.custom_fields.find(field => field?.variable_name === name)?.value
  : undefined;

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Method not allowed' });
  }

  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
  const { plan, reference } = req.body || {};

  if (!token) return send(res, 401, { error: 'Please sign in before verifying payment.' });
  if (!['full', 'monthly'].includes(plan)) return send(res, 400, { error: 'Invalid payment plan.' });
  if (typeof reference !== 'string' || reference.length < 8 || reference.length > 100 || !/^[A-Za-z0-9._-]+$/.test(reference)) {
    return send(res, 400, { error: 'Invalid Paystack reference.' });
  }

  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PAYSTACK_SECRET_KEY } = process.env;
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !PAYSTACK_SECRET_KEY) {
    console.error('Payment verification environment is not configured.');
    return send(res, 500, { error: 'Payment verification is temporarily unavailable.' });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false }
  });

  try {
    // Resolve the account from the verified Supabase access token, never from request JSON.
    const { data: authData, error: authError } = await supabase.auth.getUser(token);
    const user = authData?.user;
    if (authError || !user) return send(res, 401, { error: 'Your session is invalid or has expired.' });

    // Prices are read from the trusted server-side settings table.
    const feeKey = plan === 'full' ? 'full_fee' : 'monthly_fee';
    const { data: feeRow, error: feeError } = await supabase
      .from('settings')
      .select('value')
      .eq('key', feeKey)
      .maybeSingle();
    if (feeError) throw feeError;

    const expectedNaira = Number.parseInt(feeRow?.value, 10);
    if (!Number.isSafeInteger(expectedNaira) || expectedNaira <= 0) {
      console.error('Missing or invalid configured fee:', feeKey);
      return send(res, 503, { error: 'The selected course fee is not configured. Please contact support.' });
    }

    // Confirm that the authenticated account has a student record.
    const { data: student, error: studentError } = await supabase
      .from('students')
      .select('id, student_id, is_tutorial_student, phone, department, program, level')
      .eq('user_id', user.id)
      .maybeSingle();
    if (studentError) throw studentError;
    if (!student) return send(res, 404, { error: 'Student profile not found.' });
    if (student.is_tutorial_student !== true) {
      return send(res, 403, { error: 'Tutorial enrollment is required before course payment.' });
    }
    if (!student.phone || !student.department || !student.program || !student.level) {
      return send(res, 409, { error: 'Please complete your student profile before verifying course payment.' });
    }

    // Idempotent retry: a completed reference for this same user/plan is already done.
    const { data: priorPayment, error: priorError } = await supabase
      .from('payments')
      .select('user_id, student_id, amount, plan, status')
      .eq('reference', reference)
      .maybeSingle();
    if (priorError) throw priorError;
    if (priorPayment) {
      if (priorPayment.user_id === user.id &&
          priorPayment.plan === plan &&
          Number(priorPayment.amount) === expectedNaira &&
          priorPayment.status === 'successful') {
        return send(res, 200, { success: true, studentId: student.student_id });
      }
      return send(res, 409, { error: 'This payment reference has already been used.' });
    }

    const verifyResponse = await fetch(
      'https://api.paystack.co/transaction/verify/' + encodeURIComponent(reference),
      { headers: { Authorization: 'Bearer ' + PAYSTACK_SECRET_KEY } }
    );
    const verifyData = await verifyResponse.json();
    const transaction = verifyData?.data;

    if (!verifyResponse.ok || !verifyData?.status || !transaction) {
      return send(res, 400, { error: 'Paystack could not verify this transaction.' });
    }
    if (transaction.status !== 'success' ||
        transaction.reference !== reference ||
        transaction.currency !== 'NGN' ||
        Number(transaction.amount) !== expectedNaira * 100) {
      return send(res, 400, { error: 'The transaction does not match the selected course fee.' });
    }

    const transactionUserId = String(customField(transaction.metadata, 'user_id') || '');
    const transactionPlan = String(customField(transaction.metadata, 'plan') || '');
    if (transactionUserId !== user.id || transactionPlan !== plan) {
      return send(res, 403, { error: 'The Paystack transaction metadata does not match this account and payment plan.' });
    }

    const paidEmail = String(transaction.customer?.email || '').trim().toLowerCase();
    const accountEmail = String(user.email || '').trim().toLowerCase();
    if (!paidEmail || !accountEmail || paidEmail !== accountEmail) {
      return send(res, 403, { error: 'The Paystack transaction email does not match your signed-in account.' });
    }

    // The database function inserts the payment and activates the student in one transaction.
    const { data: studentId, error: activationError } = await supabase.rpc('activate_course_payment', {
      p_user_id: user.id,
      p_plan: plan,
      p_amount: expectedNaira,
      p_reference: reference,
      p_transaction_id: String(transaction.id),
      p_paid_at: transaction.paid_at || transaction.paidAt || new Date().toISOString()
    });

    if (activationError) {
      // A concurrent retry may have completed the same reference between the checks above.
      const { data: completed, error: completedError } = await supabase
        .from('payments')
        .select('user_id, plan, amount, status')
        .eq('reference', reference)
        .maybeSingle();
      if (!completedError && completed &&
          completed.user_id === user.id &&
          completed.plan === plan &&
          Number(completed.amount) === expectedNaira &&
          completed.status === 'successful') {
        const { data: refreshedStudent } = await supabase
          .from('students')
          .select('student_id')
          .eq('user_id', user.id)
          .maybeSingle();
        return send(res, 200, { success: true, studentId: refreshedStudent?.student_id || null });
      }
      console.error('Atomic payment activation failed:', activationError.message);
      return send(res, 409, { error: 'Payment was verified but could not be applied. Contact support with your Paystack reference.' });
    }

    return send(res, 200, { success: true, studentId });
  } catch (error) {
    console.error('Payment verification error:', error.message);
    return send(res, 500, { error: 'Server error during payment verification.' });
  }
};
