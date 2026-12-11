# TASK-1B — Migration platform

## Scope

Add only cross-cutting, schema-owned platform tables: migration ledger, outbox, audit log and idempotency keys. No business/account data is created in this task.

## Acceptance criteria

- [x] Migrations apply in filename order and are recorded exactly once.
- [x] A rerun is a no-op.
- [x] Runner sends `ROLLBACK` and never writes the ledger on migration failure.
- [x] Outbox table supports a valid event insert.
- [x] All backend and mobile quality gates pass.

`pg-mem` is used for fast unit coverage; its DDL rollback semantics differ from PostgreSQL. A PostgreSQL container migration/rollback test remains a mandatory integration gate before production readiness.

## Evidence

| Command | Result |
|---|---|
| `backend: npm run typecheck` | pass |
| `backend: npm run test` | 2 files / 4 tests pass |
| `backend: npm run build` | pass |
| `mobile: npm run test` | pass |
| `mobile: npx tsc --noEmit` | pass |
| `mobile: npm run lint` | pass |
| `git diff --check` | pass |
