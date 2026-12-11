CREATE TABLE document_bookmarks (
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (account_id, document_id)
);
CREATE TABLE document_shares (
  document_id UUID NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  group_id UUID NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
  permission TEXT NOT NULL CHECK (permission IN ('view','comment','edit')),
  shared_by UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (document_id, group_id)
);
CREATE INDEX document_shares_group_idx ON document_shares(group_id);
ALTER TABLE group_posts ADD COLUMN task_status TEXT;
UPDATE group_posts SET task_status='todo' WHERE kind='task';
CREATE TABLE group_invitations (
  id UUID PRIMARY KEY,
  group_id UUID NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
  invited_by UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'queued_mock' CHECK (status='queued_mock'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX group_invitations_group_idx ON group_invitations(group_id,created_at);
-- TODO: [ADVANCED - MOCKED] Replace queued_mock delivery with SMTP adapter.
