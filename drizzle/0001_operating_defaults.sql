INSERT OR IGNORE INTO schema_version (key, value) VALUES ('djys_operating_system', '1.0.0');

INSERT OR IGNORE INTO integrations (key, provider, status, config_json) VALUES
  ('calendar', 'Google Calendar', 'not_configured', '{}'),
  ('email', 'Resend', 'not_configured', '{}'),
  ('payments', 'External payment reconciliation', 'not_configured', '{}'),
  ('contracts', 'E-sign adapter', 'not_selected', '{}'),
  ('storage', 'ChatGPT Sites R2', 'configured_by_binding', '{}');

INSERT OR IGNORE INTO settings (key, value_json) VALUES
  ('business.timezone', '{"timezone":"America/Chicago"}'),
  ('business.response_sla', '{"minutes":60}'),
  ('features', '{"webgl":true,"portal":true,"guestLists":true,"publicPrices":false,"demoMode":false}'),
  ('privacy.retention', '{"status":"approval_required"}');
