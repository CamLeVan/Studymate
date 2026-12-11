# TASK-4A — Schedule read model

## Scope

M04 introduces course sessions and private personal events. Schedule reads use interval-overlap semantics (`starts_at < to` and `ends_at > from`) and retrieve course sessions only through the caller's enrollment.

## Contract

`GET /api/v1/me/schedule?from=<ISO>&to=<ISO>` requires a Bearer JWT and returns `{ items: ScheduleItem[] }`. Invalid or inverted date ranges return 400; a missing/invalid token returns 401.

## Acceptance criteria

- [x] Course and personal-event tables have ownership/time indexes and enforced end-after-start constraints.
- [x] JWT scope prevents a caller from reading another account's personal events or un-enrolled course sessions.
- [x] Range validation and unit/HTTP contract tests pass.
- [x] Live PostgreSQL E2E returns an enrolled course session.

## Evidence

2026-12-11: `backend: npm run typecheck`, `npm run test` (**10 files / 18 tests**) and `npm run build` passed. Live Docker PostgreSQL test inserted `SE101 integration lecture`; its authorized range query returned that session with course ID and location.
