# TASK-3A — Academic course catalog

## Scope

M03 introduces courses and enrollment ownership. A student receives only active courses in which the authenticated account is enrolled. Search occurs after repository scoping, so it cannot widen access.

## Contract

`GET /api/v1/me/courses?query=<optional>` requires Bearer JWT and returns `{ items: Course[] }`. The course catalog migration creates `courses` and `course_enrollments` with foreign keys, status and credit constraints.

## Acceptance criteria

- [x] Migration is ledgered and rerunnable.
- [x] Read endpoint is JWT-protected and scopes by enrolled account.
- [x] Optional search only filters already-authorized results.
- [x] Backend typecheck, tests and production build pass.
- [ ] Admin course management, class sessions and frontend wiring are separate M03 tasks.

## Evidence

2026-12-11: `backend: npm run typecheck`, `npm run test` (**9 files / 17 tests**) and `npm run build` passed. `test/course-http.test.ts` proves JWT enforcement and account-scoped search. Live PostgreSQL E2E inserted and enrolled `SE101`; authenticated search returned `SE101` through `GET /api/v1/me/courses?query=engineering`.
