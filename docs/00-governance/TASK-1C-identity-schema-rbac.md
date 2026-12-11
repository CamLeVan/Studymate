# TASK-1C — Identity schema & RBAC baseline

## Scope

Create database ownership for accounts, role assignments, refresh sessions and password-reset tokens; define the four approved global roles and their system/user-management boundary. No login, password hashing, JWT, OTP, SSO or mobile integration is included yet.

## Acceptance criteria

- [x] Identity migration applies after the platform migration.
- [x] Only student, lecturer, admin and super_admin are accepted global roles.
- [x] Admin cannot perform super_admin actions.
- [x] Backend and mobile quality gates pass.

## Evidence

| Command | Result |
|---|---|
| `backend: npm run typecheck` | pass |
| `backend: npm run test` | 3 files / 6 tests pass |
| `backend: npm run build` | pass |
| `mobile: npm run test` | pass |
| `mobile: npx tsc --noEmit` | pass |
| `mobile: npm run lint` | pass |
| `git diff --check` | pass |
