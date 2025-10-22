CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS partners (
    partner_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    allowed_origins text [],
    created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS partner_brand_configs (
    brand_config_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id uuid REFERENCES partners(partner_id) ON DELETE CASCADE,
    config jsonb NOT NULL,
    version int DEFAULT 1,
    active boolean DEFAULT true,
    created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS flows (
    flow_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key text UNIQUE NOT NULL,
    name text NOT NULL
);
CREATE TABLE IF NOT EXISTS intents (
    intent_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id uuid REFERENCES partners(partner_id) ON DELETE CASCADE,
    flow_id uuid REFERENCES flows(flow_id),
    status text NOT NULL DEFAULT 'created',
    payload jsonb,
    created_by text,
    created_at timestamptz DEFAULT now()
);
CREATE TABLE IF NOT EXISTS webhook_subscriptions (
    sub_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    partner_id uuid REFERENCES partners(partner_id) ON DELETE CASCADE,
    callback_url text,
    secret text,
    active boolean DEFAULT true
);
CREATE TABLE IF NOT EXISTS webhook_deliveries (
    delivery_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    sub_id uuid REFERENCES webhook_subscriptions(sub_id) ON DELETE CASCADE,
    event_type text,
    event_id uuid,
    payload jsonb,
    status text DEFAULT 'pending',
    attempts int DEFAULT 0,
    last_attempt_at timestamptz
);
INSERT INTO flows (key, name)
VALUES ('account_link', 'Account Linking') ON CONFLICT DO NOTHING;
INSERT INTO flows (key, name)
VALUES ('payment', 'Corporate Payment') ON CONFLICT DO NOTHING;
INSERT INTO flows (key, name)
VALUES ('statement_analysis', 'Statement Analysis') ON CONFLICT DO NOTHING;