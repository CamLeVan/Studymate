# TASK-12A — System settings and audit

## Acceptance

- [x] Admin and super_admin only may list, read, upsert and delete settings, and read audit entries.
- [x] Setting keys and JSON values are validated.
- [x] PostgreSQL writes pair setting mutation and audit insertion in one transaction.
- [x] HTTP test verifies 403 for student, upsert/read/delete for admin, and audit read.
- [ ] PostgreSQL integration, user administration and system operations remain pending.

## Evidence

2026-12-11: backend typecheck, 16 files / 24 tests and build passed. `backend/test/admin-settings-http.test.ts` verifies the API contract and RBAC. SSO and backup execution are `TODO: [ADVANCED - MOCKED]`.
