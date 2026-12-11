CREATE TABLE group_posts (id UUID PRIMARY KEY,group_id UUID NOT NULL REFERENCES study_groups(id) ON DELETE CASCADE,author_id UUID NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,kind TEXT NOT NULL CHECK(kind IN ('activity','task','chat')),body TEXT NOT NULL CHECK(body<>''),created_at TIMESTAMPTZ NOT NULL);
CREATE INDEX group_posts_group_created_idx ON group_posts(group_id,created_at DESC);
-- TODO: [ADVANCED - MOCKED] Realtime chat delivery, presence and moderation.
