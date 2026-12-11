# TASK-1A — Backend foundation

## Scope

Establish a separately testable Modular Monolith runtime before adding any business endpoint. No external provider or credential is touched.

## Acceptance criteria

- [x] Backend has isolated TypeScript build/typecheck/test commands.
- [x] Environment parsing rejects invalid configuration.
- [x] Health endpoint starts in-process and returns a stable payload.
- [x] No database/SSO/mail/object-storage connection occurs in this task.
- [x] Mobile gates from Task 0 remain green.

## Evidence

| Command | Result |
|---|---|
| `backend: npm run typecheck` | pass |
| `backend: npm run test` | 1 file / 2 tests pass |
| `backend: npm run build` | pass |
| `mobile: npm run test` | 1 suite / 1 test pass |
| `mobile: npx tsc --noEmit` | pass |
| `mobile: npm run lint` | pass |
| `git diff --check` | pass |
