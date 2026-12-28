# CourseMate Payment and Enrollment Audit — 2026-12-28

Branch: `react-migration`

Production branch `main` and the production URL were not changed.

## Changes made

1. **Logbook checkout public key**
   - Removed the hard-coded Paystack test public key from `src/StudentLogbookCheckout.jsx`.
   - Checkout now requires `VITE_PAYSTACK_PUBLIC_KEY` and fails closed when it is missing or malformed.
   - This matches the earlier hardening in `src/PaymentPage.jsx`.

2. **Course payment transaction binding**
   - `api/verify-payment.js` now checks Paystack's `user_id` and `plan` custom metadata against the authenticated Supabase user and selected plan.
   - Existing server-side checks remain: authenticated account, tutorial enrollment, configured fee, successful transaction, exact reference, NGN currency, exact amount, and matching customer email.
   - Payment activation remains in the service-role-only atomic database function.

3. **Logbook payment verification rate limiting**
   - `api/verify-logbook-payment.js` now uses the existing server-side rate limiter.
   - Limits are 10 verification attempts per trusted IP per 10 minutes and 5 attempts per order/reference pair per 10 minutes.
   - The limiter fails closed if trusted IP or rate-limit configuration is unavailable.

4. **Email-confirmation registration handling**
   - `src/AuthPages.jsx` now checks whether Supabase returned an active session after password sign-up.
   - If email confirmation is required and no session exists yet, the app asks the user to confirm their email and sign in before writing the student row.
   - This avoids attempting an authenticated-only student insert with no access token. The existing login flow routes a signed-in account without a student row back to the registration-resume form.

## Live database check

- 37 logbook orders currently have a non-null `payment_reference`.
- No duplicate non-null payment-reference groups were found.
- The `logbook_orders.payment_reference` column currently has no unique index.
- No database schema or order/payment records were changed in this pass.

A partial unique index on non-null `payment_reference` would close the remaining concurrent-reference race. The existing rows pass the duplicate pre-check, but the index has not been applied because database schema changes require separate explicit approval.

## Configuration dependency

Both course and logbook checkout now require `VITE_PAYSTACK_PUBLIC_KEY`. The earlier Vercel environment inventory found no such variable configured. Configure the test public key in Preview and the live public key in Production before enabling payments in those environments. The corresponding `PAYSTACK_SECRET_KEY` must match the public key's environment. No key values were read, changed, or committed.

## Not yet verified

- No real Paystack payment was initiated.
- No real email was sent.
- Full authenticated browser testing of registration, Google onboarding, tutorial enrollment, payment return, profile, and dashboard remains outstanding.
- Vercel Preview deployment is currently blocked by the project's daily deployment API quota. The latest code is not represented by the older available Preview deployment.
- The React build must be confirmed by the GitHub Actions run associated with the latest commits.

## Next actions

1. Obtain explicit approval before applying the partial unique index.
2. Configure matching Paystack public/secret keys for Preview and Production.
3. Complete browser-based end-to-end tests with Paystack test mode only.
