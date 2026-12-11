CREATE TABLE assignments (
  id UUID PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (title <> ''),
  instructions TEXT NOT NULL DEFAULT '',
  due_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL
);
CREATE TABLE assignment_submissions (
  assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('draft', 'submitted')),
  submitted_at TIMESTAMPTZ,
  PRIMARY KEY (assignment_id, account_id)
);
CREATE INDEX assignments_course_due_idx ON assignments (course_id, due_at);
