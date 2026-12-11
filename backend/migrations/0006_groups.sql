CREATE TABLE study_groups (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL CHECK (name <> ''),
  description TEXT NOT NULL DEFAULT '',
  invite_code TEXT NOT NULL UNIQUE CHECK (invite_code <> ''),
  owner_account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE study_group_members (
  group_id UUID NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  member_role TEXT NOT NULL CHECK (member_role IN ('owner', 'member')),
  joined_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (group_id, account_id)
);

CREATE INDEX study_group_members_account_idx ON study_group_members (account_id, joined_at);
