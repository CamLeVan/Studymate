ALTER TABLE documents ADD COLUMN moderation_status TEXT NOT NULL DEFAULT 'pending' CHECK (moderation_status IN ('pending','approved','rejected'));
ALTER TABLE documents ADD COLUMN moderation_reason TEXT;
ALTER TABLE documents ADD COLUMN moderated_by UUID REFERENCES accounts(id) ON DELETE SET NULL;
ALTER TABLE documents ADD COLUMN moderated_at TIMESTAMPTZ;
CREATE INDEX documents_moderation_status_idx ON documents (moderation_status, created_at);
