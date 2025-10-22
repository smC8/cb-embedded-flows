INSERT INTO partners (partner_id, name, allowed_origins)
VALUES (
        '11111111-1111-1111-1111-111111111111',
        'Acme Fintech',
        ARRAY ['http://localhost:3000']
    ) ON CONFLICT DO NOTHING;
INSERT INTO partner_brand_configs (partner_id, config)
VALUES (
        '11111111-1111-1111-1111-111111111111',
        '{"version":1, "name":"Acme Fintech", "colors":{"primary":"#00007A","accent":"#CCFB5D"}, "logo":"https://via.placeholder.com/120x40?text=Acme"}'::jsonb
    ) ON CONFLICT DO NOTHING;
INSERT INTO webhook_subscriptions (partner_id, callback_url, secret)
VALUES (
        '11111111-1111-1111-1111-111111111111',
        'http://host.docker.internal:4001/webhooks/cb',
        'supersecret123'
    ) ON CONFLICT DO NOTHING;