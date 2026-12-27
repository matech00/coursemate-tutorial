# Guest API Rate-Limit Verification

Date: 2026-12-28

Branch: `react-migration`

## Live Preview test

Tested the Preview deployment's `POST /api/lookup-logbook-order` endpoint using a non-existent order number and a test-only email address. The test did not create an order or send email.

Results:
- Requests 1–5 for the same order/email pair returned the normal generic `404` response.
- Request 6 for the same pair returned `429 Too many requests`.
- The `429` response included a `Retry-After` header.
- A second sequence used unique order/email pairs while sending a forged `x-vercel-forwarded-for` header. Four requests returned the generic `404`; the fifth returned `429` with `Retry-After`, showing that the caller-supplied forwarded header did not bypass the IP threshold.
- The test used Vercel's temporary deployment-protection share link; that link was revoked after testing.
- The temporary test sandbox was stopped.

## Database verification

- The `public.api_rate_limits` table has RLS enabled.
- `anon` and `authenticated` cannot SELECT from the table.
- `anon` and `authenticated` cannot execute `public.consume_api_rate_limit(text,text,integer,integer)`.
- `service_role` can execute the RPC.
- A separate SQL test confirmed the first request is allowed and the next request over the configured threshold is denied; the temporary SQL test row was deleted.

## Not yet verified

- Concurrent request races under load.
- Live order-creation and feedback thresholds. Those paths were not invoked because a valid request could create a real order or send a real email.
- Full browser workflows for checkout, order lookup and feedback.
- Missing trusted-IP / missing-secret failure paths in the deployed HTTP runtime.

No real order, payment, feedback email, or customer data was created or changed during these tests.
