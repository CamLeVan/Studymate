CREATE TABLE quizzes (id UUID PRIMARY KEY, course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE, title TEXT NOT NULL CHECK (title <> ''), opens_at TIMESTAMPTZ, closes_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL);
CREATE TABLE grades (id UUID PRIMARY KEY, account_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE, category TEXT NOT NULL, score NUMERIC(5,2) NOT NULL CHECK (score BETWEEN 0 AND 100), published_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL);
CREATE INDEX grades_account_course_idx ON grades (account_id, course_id);
-- TODO: [ADVANCED - MOCKED] Quiz question engines, proctoring, adaptive grading and grade analytics are adapter-backed advanced features.
