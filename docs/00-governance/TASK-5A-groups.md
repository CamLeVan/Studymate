# TASK-5A — Study group core

## Scope

M05 establishes study-group membership: list the caller's groups and join a group through a normalized invite code. Membership is the authorization boundary for later chat, task and activity features.

## Advanced mock boundary

`// TODO: [ADVANCED - MOCKED]` applies to realtime chat transport, message moderation, presence and activity fan-out. Their contract will be layered on this membership boundary.

## Acceptance criteria

- [x] Group and membership migration is ledgered with ownership and membership indexes.
- [x] List only returns groups where the JWT subject is a member.
- [x] Join validates/normalizes invite code, is idempotent and returns 404 for an unknown group.
- [x] Backend typecheck, tests and production build pass.
- [x] Expo API client provides real authenticated group endpoints.

## Evidence

2026-12-11: Backend `npm run typecheck`, `npm run test` (**11 files / 19 tests**) and `npm run build` passed. Expo `npx tsc --noEmit`, `npm run lint` and `npm run test` passed after wiring SecureStore-backed token handling and real auth/group endpoints.
