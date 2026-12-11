# Batch B — M06–M09 backend core

## Acceptance checklist

- [x] M06 document metadata create/list/read/update/delete and search; owner scope on every operation.
- [x] M07 assignment create/read/update/delete for editor roles; enrolled student submit; read scoped to enrollment.
- [x] M08 quiz create/read/update/delete for editor roles; enrolled student attempt persisted in migration `0012`.
- [x] M09 grade create/read/update/delete for editor roles; student list only published grades belonging to self.
- [x] PostgreSQL E2E exercises CRUD and submission/attempt persistence, forbidden student authoring, owner boundary and validation.
- [x] Backend `typecheck`, `npm test`, `build` pass with real PostgreSQL 16.

## Evidence

2026-12-11: `DATABASE_URL=postgres://studymate:***@127.0.0.1:5433/studymate npm test` returned 20 files / 28 tests passing, including `batch-b-postgres.test.ts`. `npm run typecheck` and `npm run build` passed. E2E fixture accounts/course are removed in `finally` after child records are deleted.

## Advanced boundaries

`// TODO: [ADVANCED - MOCKED]` binary S3 upload/download, malware scanning, plagiarism detection, annotation, question bank, proctoring and automatic grading. Expo screen wiring is a separate phase.
