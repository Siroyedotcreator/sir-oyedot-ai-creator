# Sir Oyedot registration and account dashboard: CONFIGURATION REQUIRED

## Architecture
- Supabase Auth manages sign-up, password login, verified email, password recovery, Google OAuth and logout.
- Supabase's publishable/anon key is public. A secret/service-role key is NEVER used in the browser.
- Vercel APIs validate Supabase JWTs by fetching /auth/v1/user from Supabase on EVERY privileged request, and require verified email.
- The ONLY administrator role comes from a server-managed `site_roles` PostgreSQL table. No email, user metadata or frontend parameter grants admin access.
- Purchases and entitlements are linked to the Supabase verified user ID, rather than a device cookie.
- Existing owner content dashboard at /admin.html remains separate with its own access checks.

## Required setup (not done automatically)
1. Create a NEW Supabase project for Sir Oyedot AI Creator in the correct organization. Do NOT reuse the unrelated IBTS Recruit database.
2. In Supabase Auth, enable email/password sign-in and **Confirm email**. Configure site URL `https://sir-oyedot-ai-creator.vercel.app` and redirect allow-list `https://sir-oyedot-ai-creator.vercel.app/auth.html`.
3. In Supabase Auth Providers, enable Google OAuth using credentials created in Google Cloud and the callback URL Supabase displays. Google's button only works AFTER the provider is configured.
4. Create a dedicated PostgreSQL database for website payments and roles, apply `db/payments.sql` and then `db/auth_roles.sql`. This may be the website Supabase Postgres database, accessed from Vercel with DATABASE_URL. Do not expose these tables to anonymous REST clients; if using public schema, enable RLS, revoke anon/authenticated access, and only access with server database credentials.
5. On the correct Vercel project set: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` (or legacy SUPABASE_ANON_KEY), `DATABASE_URL`; separately the Paystack TEST secret (see PAYSTACK_SETUP.md). DO NOT commit keys.
6. Register the OWNER in /auth.html, verify the email, then look up their Supabase Auth UUID and use the commented admin grant statement in db/auth_roles.sql. The admin-portal page defaults to deny for everyone until explicitly granted.
7. Redeploy. Test email verification, wrong password, recovery, Google OAuth, sign-out, user isolation, admin 403 and payment account ownership with separate users.
8. Keep live payments disabled until Paystack tests are complete.

## Known constraints
- Supabase JS manages browser login state in local storage; mitigate with a strict CSP, dependency pinning and no third-party ad scripts on account pages. Consider HttpOnly SSR cookies and CSRF protection as a future hardening step.
- Authentication is NOT LIVE until Supabase Auth project, redirects, Google provider and database are configured and verified.
- Email deliverability requires configuring an email provider/SMTP in Supabase for production volume.
- The legacy /admin.html content editor is protected by a DIFFERENT auth mechanism and remains unchanged. To unify it, separately migrate its backend role enforcement.
- Any historical purchases from the pre-auth anonymous-browser flow require manual verified linking to their owner; we do not auto-assign history based on email alone.
