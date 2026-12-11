CREATE TABLE accounts (
  id UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  status TEXT NOT NULL CHECK (status IN ('active', 'locked', 'pending_verification')),
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE TABLE roles (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL
);

INSERT INTO roles (code, description) VALUES
  ('student', 'Student account'),
  ('lecturer', 'Lecturer account'),
  ('admin', 'Administrator account'),
  ('super_admin', 'Privileged system administrator');

CREATE TABLE account_roles (
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  role_code TEXT NOT NULL REFERENCES roles(code),
  granted_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (account_id, role_code)
);

CREATE TABLE auth_sessions (
  id UUID PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  refresh_token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX auth_sessions_account_idx ON auth_sessions (account_id, expires_at);

CREATE TABLE password_reset_tokens (
  id UUID PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL
);
