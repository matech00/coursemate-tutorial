# CourseMate Payment Verification Audit — 2026-12-28

## Scope
Read-only review of the React migration payment page, Vercel payment verification handler, and atomic Supabase payment activation function. A small configuration-safety correction was committed to the React page. No real payment was initiated and no payment, student, or order records were changed.

## Verified controls
- The browser sends the signed-in Supabase access token to the Vercel verification endpoint.
- The server resolves the user from the validated token; it does not trust a user ID supplied in request JSON.
- The server reads the selected course fee from the protected settings table.
- It requires an existing tutorial-student record.
- It asks Paystack's server API to verify the reference, then checks transaction success, exact reference, NGN currency, exact configured amount, and customer email matching the authenticated account.
- Only after those checks does it invoke `public.activate_course_payment`.
- The activation RPC is granted to `service_role`, uses an empty search path, locks the student row, rechecks for an already-used reference, and applies payment/student updates in one database transaction.
- Idempotent retry handling exists in both the API and database function.

## Configuration issue found and corrected
The React payment page previously contained a hard-coded Paystack test public key as a fallback. The Vercel project environment inventory contained `PAYSTACK_SECRET_KEY` but did not contain `VITE_PAYSTACK_PUBLIC_KEY`. The frontend could therefore silently fall back to the test key when its intended public key was missing.

On `react-migration`, the hard-coded fallback was removed. The page now requires a valid `VITE_PAYSTACK_PUBLIC_KEY` value and displays a configuration error rather than silently using a test key.

The public key is not a secret, but it must match the intended environment:
- Preview: configure the Paystack test public key in Vercel Preview.
- Production: configure the Paystack live public key in Vercel Production.
- Keep `PAYSTACK_SECRET_KEY` server-only and matched to the same Paystack environment.

No key values were read or exposed. No environment variables were changed.

## Follow-up items
1. Configure `VITE_PAYSTACK_PUBLIC_KEY` for Preview and Production with the correct respective keys.
2. Confirm the existing `PAYSTACK_SECRET_KEY` values correspond to those same environments without exposing them.
3. Verify the new React branch deployment builds successfully after the commit.
4. Test with Paystack test mode only, using a controlled test account and test transaction, before any live transaction.
5. Consider checking the Paystack custom metadata fields (`user_id` and `plan`) against the authenticated user and selected plan as additional transaction-binding defense. The current server already binds the verified transaction to the account by matching the Paystack customer email to the authenticated account and checking the exact amount.

## Safety and release status
- No real payments, emails, orders, or notifications were triggered.
- No database schema or payment records were changed.
- The change is isolated to `react-migration`; `main` and the live production site were not changed.
- Payment end-to-end testing is not complete. Do not treat payment as production-ready until environment keys are correctly configured and test-mode verification passes.
