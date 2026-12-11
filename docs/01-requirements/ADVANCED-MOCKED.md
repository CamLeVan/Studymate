# StudyMate — one list of advanced mocked integrations

This is the single tracking list for `// TODO: [ADVANCED - MOCKED]`. A persisted mock contract means the UI can record a request or show a sample; it does not prove the external action happened.

| Priority | Feature | Current contract | Real integration acceptance |
|---|---|---|---|
| P0 | File bytes, downloads, object storage, malware checks, signed links | Document metadata and sample data URL in `DocumentActions`; feedback image attachments unavailable | Upload/read/delete actual bytes with authorization, expiry and integrity tests |
| P0 | SSO and institutional timetable sync | Admin saves SSO config/request timestamp; no identity or calendar exchange | Signed OIDC/SAML flow, account linking, reconciliation and rollback tests |
| P0 | Backup and restore | Admin records a request timestamp; no backup artifact | Encrypted PostgreSQL/object backup, restore drill and recovery-time evidence |
| P1 | MFA, backup codes and FaceID enrollment | A62/U23 explicitly show unavailable state | Device enrollment, TOTP verification, recovery and security tests |
| P1 | Push, email and SMS notification delivery | Inbox fan-out is real PostgreSQL; transport and audience segmentation unavailable | Delivery workers, retries, opt-out, targeting, provider failure tests |
| P1 | Group invitation email | Invitation address/status `queued_mock` stored in PostgreSQL | SMTP delivery, expiry, acceptance and bounce handling |
| P1 | Quiz question bank, automatic grading, proctoring | Basic answer map is stored; score is entered separately | Question/answer validation, rubric, scoring, attempt rules and proctoring tests |
| P1 | Detailed audit and outbox/event dispatch | User/settings audit rows and notification inbox exist; comprehensive action audit/event relay unavailable | Transactional outbox, replay/idempotency and full action coverage tests |
| P2 | Realtime group chat/activity/presence | Group posts and task status persist; clients refresh on navigation | Realtime delivery, reconnect/order and multi-device tests |
| P2 | Plagiarism checks, rubric grading and document annotation | Assignment CRUD/submission is real | Pluggable analyzers and review workflow with deterministic tests |
| P2 | Analytics by faculty, physical storage statistics and PDF/Excel report export | Admin views use available API counts/audit; CSV preview uses API data | Correct aggregate definitions, exports and large-data tests |
| P2 | Feedback image attachments and outbound response email | Feedback/reply persists in PostgreSQL | Attachment storage and verified SMTP delivery |
| P2 | Department/cohort user directory filters | A73 applies real status filter; faculty/cohort selectors explicitly show unavailable state | Persist faculty/cohort attributes, provide guarded filter API and validate list/count consistency |

Core gaps that lack even a finished mock contract belong in the RTM and must not be hidden in this advanced list.
