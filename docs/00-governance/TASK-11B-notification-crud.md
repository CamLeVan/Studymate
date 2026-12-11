# TASK-11B — Notification CRUD

## Acceptance

- [x] List is scoped by JWT account ID.
- [x] Create is restricted to admin and super_admin.
- [x] Mark read and delete are scoped to the owning account.
- [x] Payload and ID validation reject malformed input.
- [ ] PostgreSQL integration and full CRUD HTTP tests remain pending.

## Evidence

2026-12-11: backend typecheck, 16 files / 24 tests and build passed after CRUD changes. The existing HTTP test verifies read ownership and student create rejection. Push delivery and broadcast fan-out are `TODO: [ADVANCED - MOCKED]`.
