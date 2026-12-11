# Pha 1 — Backend core M01–M12

## Acceptance

- [x] M01 verification code is one-time, login gated by active status, password change/reset and account deactivation exercised against PostgreSQL.
- [x] M02 self-owned profile CRUD exercised against PostgreSQL.
- [x] M03 course CRUD and enrollment exercised against PostgreSQL.
- [x] M04 personal events and course sessions exercised against PostgreSQL.
- [x] M05 group CRUD and owner guard exercised against PostgreSQL.
- [x] Batch A (M10–M12) and Batch B (M06–M09) evidence linked in RTM.
- [x] Backend final typecheck, tests and build pass.

## Local mock boundaries

The registration and reset codes are returned only in development/test responses for local flows. Production responses omit codes. SMTP delivery, SSO, push, S3 binary storage, realtime chat, proctoring, automatic grading and backup execution still require their adapters. Production identity verification is not operational until SMTP delivery is connected; do not deploy this backend as a complete production identity system.

## Evidence

2026-12-11: `backend/test/identity-postgres.test.ts` and `backend/test/phase1-postgres.test.ts` exercised live PostgreSQL 16 through HTTP injection. Final backend commands `npm run typecheck`, `npm test` (22/22 files, 30/30 tests), and `npm run build` passed with `DATABASE_URL` pointing to the local PostgreSQL container. Root Expo `npm test` (1/1), `npx tsc --noEmit`, `npm run lint`, and `git diff --check` passed. This is backend Pha 1 acceptance; UI API wiring for all 100 screens is not claimed.
