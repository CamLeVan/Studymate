CREATE TABLE notifications (id UUID PRIMARY KEY, account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, title TEXT NOT NULL, body TEXT NOT NULL, read_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL);
CREATE INDEX notifications_account_created_idx ON notifications (account_id, created_at DESC);
CREATE TABLE system_settings (key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL);
-- TODO: [ADVANCED - MOCKED] Push delivery, broadcast fan-out, SSO and backup orchestration are external adapter contracts.
