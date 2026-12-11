# TASK-1E — Refresh session and local runtime

## Scope

Implement opaque refresh-token rotation, single-session logout revocation, PostgreSQL session persistence, and a local Docker dependency stack. Access tokens remain 15-minute signed JWTs; refresh tokens are random, opaque, SHA-256-hashed before storage, and expire after 30 days.

## Acceptance criteria

- [x] Login returns a signed access token and a non-plaintext persisted refresh token.
- [x] Refresh rotates the token; a replayed or logged-out token is rejected.
- [x] Local `docker-compose.yml` supplies PostgreSQL, Redis, Mailpit and MinIO without production credentials.
- [x] Production configuration rejects a default JWT secret or absent database URL.
- [x] PostgreSQL-container integration run completed against Docker Desktop and the local PostgreSQL 16 container.

## API contract

| Endpoint | Input | Success | Failure |
|---|---|---|---|
| `POST /api/v1/auth/login` | email, password | 200 accessToken, refreshToken, account | 401 invalid credentials |
| `POST /api/v1/auth/refresh` | refreshToken | 200 rotated token pair | 401 invalid/replayed/revoked token |
| `POST /api/v1/auth/logout` | refreshToken | 204 | 400 invalid request |

## Evidence

2026-12-11: `backend: npm run typecheck`, `npm run test` (**7 files / 15 tests**) and `npm run build` passed. Root `npm run test`, `npx tsc --noEmit`, `npm run lint`, and `docker compose config` passed. `git diff --check` passed after the repository was registered as a safe local directory. Docker Desktop was started; `docker compose up -d` brought up PostgreSQL 16, Redis, Mailpit and MinIO-compatible storage. The live backend applied migrations `0001`–`0004`, served `/health`, registered `integration@vku.udn.vn`, issued an access token, rotated its refresh token, and revoked both resulting sessions. Database check: `auth_sessions` reported `2:2` (two sessions, both revoked).
