CREATE TABLE notification_broadcasts (
  id UUID PRIMARY KEY,
  actor_id UUID REFERENCES accounts(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  recipient_count INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX notification_broadcasts_created_idx ON notification_broadcasts(created_at DESC);
-- TODO: [ADVANCED - MOCKED] Push/email delivery, scheduling and audience segmentation use external adapters.
