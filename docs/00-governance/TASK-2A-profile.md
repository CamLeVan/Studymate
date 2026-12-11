# TASK-2A — Profile ownership API

## Scope

M02 adds one profile per account with private self-service read and update operations. Ownership is derived exclusively from the verified JWT `sub`; callers cannot supply or alter another account identifier.

## Data contract

`profiles(account_id PK/FK, display_name, student_code, phone, avatar_key, timezone, locale, timestamps)` is introduced by migration `0003_profiles.sql`. Application validation enforces display-name length (1–100) and bounded optional fields before persistence.

| Endpoint | Authorization | Request | Response |
|---|---|---|---|
| `GET /api/v1/me/profile` | Bearer JWT | none | 200 profile; 404 if absent |
| `PUT /api/v1/me/profile` | Bearer JWT | displayName, optional profile fields | 200 saved profile |

## Acceptance criteria

- [x] Migration is ledgered and re-runnable.
- [x] Requests without a valid JWT return 401, not an internal 500.
- [x] Profile write binds account ID to JWT identity and validates payload.
- [x] Backend typecheck, tests and production build pass.
- [ ] Frontend API client/UI wiring — scheduled after API foundations for related student modules are complete.

## Evidence

2026-12-11: `backend: npm run typecheck`, `npm run test` (**8 files / 16 tests**) and `npm run build` passed. `test/profile-http.test.ts` proves unauthenticated rejection, JWT-owned write and validation rejection. Live PostgreSQL E2E: authenticated `PUT /api/v1/me/profile` persisted `Integration Student` and returned the token subject as `accountId`.
