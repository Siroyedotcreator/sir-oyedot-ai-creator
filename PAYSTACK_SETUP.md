# Paystack test-mode integration (NOT LIVE)
Site: https://sir-oyedot-ai-creator.vercel.app
Checkout: /checkout.html
Receipt: /payment-confirmation.html
History and gated training: /my-training.html

## To activate test checkout
1. Create a NEW PostgreSQL database owned by Sir Oyedot (do not reuse IBTS Recruit's database).
2. Execute `db/payments.sql`, then `db/auth_roles.sql`. Configure Supabase Auth first: see `AUTH_SETUP.md`.
3. On the CORRECT Vercel project add encrypted `DATABASE_URL`, `PAYSTACK_SECRET_KEY=sk_test_...`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`; do not add them in frontend code or GitHub.
4. Redeploy and configure Paystack **test** webhook URL: `https://sir-oyedot-ai-creator.vercel.app/api/payments/webhook`. Confirm the Paystack account accepts this webhook and uses the legacy `x-paystack-signature` signed with secret key.
5. Try successful, declined, abandoned, duplicate and forged webhook transactions with Paystack test credentials. Verify DB state and that /my-training.html only unlocks after authenticated server verification.
6. After testing, have the site owner decide when to switch to live credentials; live mode requires an explicit `PAYSTACK_ENABLE_LIVE=yes`, and a separate deployment check.

Security: the backend owns the 500000-kobo amount. Payments are verified with Paystack status, reference, NGN currency, exact amount and customer email. Success is recorded idempotently under a unique reference, and access is checked server-side. The buyer must sign in with a verified Supabase Auth account. All new orders and entitlements are linked to the authenticated user UUID, so users can access their own purchases across devices. Historical anonymous session purchases are not assigned to a new account automatically; the owner must verify and migrate them securely. This project does not currently include downloadable premium course content; the secure My Training page holds the verified welcome and lesson outline.

Do not promote this as live payment processing until payment keys, database, webhook and end-to-end tests are in place.
