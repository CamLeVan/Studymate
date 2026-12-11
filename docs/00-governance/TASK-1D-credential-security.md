# TASK-1D — Credential security primitive

## Scope

Hash and verify passwords with Node `scrypt`, random per-password salt and constant-time comparison. This task introduces no endpoint, session, token or plaintext-password persistence.

## Acceptance criteria

- [x] Hash output never contains the plaintext input.
- [x] Correct password verifies; incorrect or malformed values fail closed.
- [x] Backend and mobile quality gates pass.

## Evidence

`backend: npm run typecheck`, `npm run build`, and 4 files / 8 tests passed. Mobile Jest, TypeScript, Expo lint and `git diff --check` also passed.
