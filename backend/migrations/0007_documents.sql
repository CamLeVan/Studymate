CREATE TABLE documents (
  id UUID PRIMARY KEY,
  owner_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (title <> ''),
  mime_type TEXT NOT NULL,
  storage_key TEXT NOT NULL UNIQUE,
  visibility TEXT NOT NULL CHECK (visibility IN ('private', 'group', 'course')) DEFAULT 'private',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX documents_owner_created_idx ON documents (owner_account_id, created_at DESC);
