CREATE TABLE courses (
  id UUID PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL CHECK (title <> ''),
  description TEXT NOT NULL DEFAULT '',
  credits SMALLINT NOT NULL CHECK (credits BETWEEN 1 AND 30),
  status TEXT NOT NULL CHECK (status IN ('active', 'archived')) DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX courses_active_code_idx ON courses (status, code);

CREATE TABLE course_enrollments (
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (course_id, account_id)
);
