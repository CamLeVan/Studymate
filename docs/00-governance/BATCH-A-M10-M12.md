# Batch A — M10, M11, M12 backend

## Acceptance checklist

- [x] M10: activity/task/chat posts persisted and read only by group members; payload validated; migration `0011`.
- [x] M11: notifications list/create/mark read/delete with ownership and admin create guard.
- [x] M12: admin user create/list/read/update/delete, status and role changes, admin guard, super-admin-only privilege escalation, audit write on mutation.
- [x] M12: settings CRUD and audit read guarded by admin role.
- [x] PostgreSQL E2E verifies admin create/delete and lock, group chat persistence and ownership through HTTP.
- [x] Backend typecheck, test and build pass with `DATABASE_URL` pointing to PostgreSQL 16.

## Evidence

2026-12-11: `DATABASE_URL=postgres://studymate:***@127.0.0.1:5433/studymate npm test` returned 19 passing files / 27 passing tests, including `batch-a-postgres.test.ts` and `notification-crud.test.ts`. `npm run typecheck` and `npm run build` passed. Test fixture records are removed in a finally block. Advanced realtime delivery, broadcast fan-out, SSO and backup remain `TODO: [ADVANCED - MOCKED]`.
