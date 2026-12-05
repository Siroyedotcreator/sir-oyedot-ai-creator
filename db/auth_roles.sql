-- Apply ONLY to the dedicated website PostgreSQL database after db/payments.sql.
-- Never create admin roles from browser-provided claims, email input, or user metadata.
CREATE TABLE IF NOT EXISTS site_roles (
 user_id uuid PRIMARY KEY,
 role text NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin')),
 created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS user_id uuid;
ALTER TABLE training_entitlements ADD COLUMN IF NOT EXISTS user_id uuid;
CREATE INDEX IF NOT EXISTS idx_payment_user_history ON payment_orders (user_id,created_at DESC);
CREATE INDEX IF NOT EXISTS idx_entitlement_user_access ON training_entitlements (user_id,product_code);
-- Once every existing non-test payment has been safely mapped by the owner to its verified Supabase user,
-- optionally require user_id NOT NULL for all purchase rows. New checkout always supplies user_id.
-- To grant the owner admin access AFTER a verified signup, run manually in the site's dedicated database:
-- INSERT INTO site_roles(user_id,role) VALUES ('<verified-supabase-auth-user-uuid>','admin')
-- ON CONFLICT (user_id) DO UPDATE SET role='admin';
-- REVOKE admin from a user by setting role='user'; never use raw_user_meta_data for authorization.
-- A role not found in site_roles always defaults to 'user'.

-- Restrict Data API visibility even if tables reside in the public schema.
ALTER TABLE site_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_entitlements ENABLE ROW LEVEL SECURITY;
DO $ BEGIN IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='anon') THEN EXECUTE 'REVOKE ALL ON TABLE site_roles,payment_orders,training_entitlements FROM anon'; END IF; IF EXISTS(SELECT 1 FROM pg_roles WHERE rolname='authenticated') THEN EXECUTE 'REVOKE ALL ON TABLE site_roles,payment_orders,training_entitlements FROM authenticated'; END IF; END $;
