-- Apply to a PostgreSQL database dedicated to Sir Oyedot AI Creator (NOT other clients' databases).
CREATE TABLE IF NOT EXISTS payment_orders (
 reference text PRIMARY KEY,
 session_hash char(64) NOT NULL,
 email text NOT NULL,
 buyer_name text NOT NULL,
 product_code text NOT NULL,
 amount_kobo integer NOT NULL CHECK (amount_kobo > 0),
 status text NOT NULL CHECK(status IN ('pending','failed','paid','mismatch','cancelled')),
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now(),
 verified_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_payment_orders_session ON payment_orders(session_hash,created_at DESC);
CREATE TABLE IF NOT EXISTS training_entitlements (
 reference text PRIMARY KEY REFERENCES payment_orders(reference),
 session_hash char(64) NOT NULL,
 product_code text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_training_entitlements_session ON training_entitlements(session_hash,product_code);
-- All database operations are server-only. Never expose these tables to unauthenticated REST clients.
