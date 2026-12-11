# StudyMate backend

Backend Modular Monolith. Current Task 1a establishes only the HTTP/config/test foundation; it intentionally does not contact a database, SSO provider, mail service or production credential.

## Commands

```powershell
npm run typecheck
npm run test
npm run build
```

## Boundary rule

New modules live at `src/modules/<module>/{domain,application,infrastructure,presentation}`. Cross-module access uses a public application contract or outbox event, never another module's infrastructure/repository.
