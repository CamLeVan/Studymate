CREATE TABLE section_enrollments (
  section_id UUID NOT NULL REFERENCES class_sections(id) ON DELETE CASCADE,
  account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (section_id, account_id)
);
CREATE INDEX section_enrollments_account_idx ON section_enrollments(account_id);
