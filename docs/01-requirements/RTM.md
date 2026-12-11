# Requirements Traceability Matrix

Figma baseline: `03. fix prototype` node `284:2`, 100 frames, 551 interactions.  
Code baseline: `SCREEN_REGISTRY`, 100 entries. Test `__tests__/screen-registry-test.ts` enforces this count/order.

Legend: **UI** = frontend screen exists; **API** = contract implemented and client integrated; **TEST** = task acceptance test exists; **UAT** = user acceptance evidence. A checkmark is permitted only after evidence is committed/linked.

| Screen range | Module owner | Requirement family | UI | API | TEST | UAT | Current task |
|---|---|---|---|---|---|---|---|
| 1–18 | M01/M02/M04/M05/M06/M07/M09/M11 | Student core/dashboard | ✓ | — | Registry | — | pending |
| 19–24 | M01/M02 | registration, OTP, reset, account security | ✓ | backend: register/verify/login/refresh/logout/reset/password/profile | M01 PostgreSQL E2E | — | Pha 1 backend |
| 25–30 | M03/M04/M09 | timetable, personal events, exams, reminders | ✓ | backend: course/session and personal event CRUD; reminders pending | M03–M04 PostgreSQL E2E | — | Pha 1 backend |
| 31–37 | M05/M08/M09/M11 | groups, invite, activity, chat, progress | ✓ | partial: M05 list/join + M10 persisted posts | Batch A HTTP and PostgreSQL E2E | — | Batch A |
| 38–43 | M06/M07/M08/M09 | tasks, comments, submission, filter | ✓ | partial: M07 assignment CRUD/submission, M08 quiz CRUD/attempt | Batch B PostgreSQL E2E | — | Batch B |
| 44–49 | M07/M10 | documents, upload, sharing, search | ✓ | partial: M06 metadata CRUD/search; binary upload mocked | Batch B PostgreSQL E2E | — | Batch B |
| 50–56 | M01/M02/M03/M09 | profile, preferences, courses, logout | ✓ | backend: profile CRUD, enrolled courses, account logout | M01–M03 PostgreSQL E2E | — | Pha 1 backend |
| 57–60 | M02/M05/M12 | feedback, offline, empty states | ✓ | — | Registry | — | pending |
| 61–66 | M01/M11 | admin auth, MFA, dashboard, export | ✓ | — | Registry | — | Task 1 |
| 67–73 | M01/M02/M12 | users, import, roles, lock, filter | ✓ | partial: M12 user CRUD/roles/status | Batch A HTTP and PostgreSQL E2E | — | Batch A |
| 74–80 | M03/M04 | academic admin and class sessions | ✓ | — | Registry | — | pending |
| 81–87 | M04/M05/M07/M12 | exams, groups, docs, storage | ✓ | — | Registry | — | pending |
| 88–93 | M09/M12 | broadcast, feedback, audit logs | ✓ | partial: notification CRUD and audit read | Task 11b/12a tests | — | Batch A |
| 94–100 | M01/M12 | system config, SSO, backup, admin account | ✓ | — | Registry | — | pending |

## Task evidence index

| Task | Scope | Status | Evidence |
|---|---|---|---|
| 0 | quality gates + 100-screen invariant | accepted | `docs/00-governance/TASK-0-quality-gate.md` |
| 1a | backend runtime/config/health foundation | accepted | `docs/00-governance/TASK-1A-backend-foundation.md` |
| 1b | migration ledger, outbox, audit, idempotency platform | accepted | `docs/00-governance/TASK-1B-migration-platform.md` |
| 1c | identity schema and global RBAC baseline | accepted | `docs/00-governance/TASK-1C-identity-schema-rbac.md` |
| 1d | password credential hash/verify primitive | accepted | `docs/00-governance/TASK-1D-credential-security.md` |
| 1e | refresh-token rotation, logout and local runtime dependencies | accepted; local Docker E2E passed | `docs/00-governance/TASK-1E-refresh-session.md`; live PostgreSQL migration/auth test plus backend tests |
| 2a | JWT-owned profile persistence and self-service API | accepted; frontend wiring pending | `docs/00-governance/TASK-2A-profile.md`; 8 backend test files / 16 tests |
| 3a | enrolled-course catalog and scoped search | accepted; catalog administration pending | `docs/00-governance/TASK-3A-academic-catalog.md`; 9 backend test files / 17 tests |
| 4a | course/personal schedule schema and account-scoped range read | accepted; schedule writes/exams/reminders pending | `docs/00-governance/TASK-4A-schedule.md`; 10 backend test files / 18 tests + PostgreSQL E2E |
| 5a | study-group membership list/join core | accepted; realtime chat/activity mocked | `docs/00-governance/TASK-5A-groups.md`; 11 backend test files / 19 tests |
| 6a | document metadata list, owner scoped | partial: upload CRUD and storage adapter pending | `backend/test/documents-http.test.ts`; 12 files / 20 tests at task gate |
| 7a | assignment list, enrollment scoped | partial: authoring and submissions pending | `backend/test/assignments-http.test.ts`; 13 files / 21 tests at task gate |
| 8a–9a | assessment schema and published grade list | partial: quiz attempts and grading CRUD pending | `backend/test/grades-http.test.ts`; 14 files / 22 tests at task gate |
| 10a | group membership as collaboration boundary | partial: activity and chat pending | `backend/test/groups-http.test.ts` |
| 11a | notification list/create/read/delete | API and RBAC implemented; delivery adapter pending | `backend/test/notifications-http.test.ts`; CRUD test coverage incomplete |
| 12a | settings CRUD and audit read | API and RBAC implemented; PostgreSQL E2E pending | `backend/test/admin-settings-http.test.ts` |
| Batch A | M10 persisted activity/task/chat posts; M11 notification CRUD; M12 user/role/status CRUD and settings/audit | backend API accepted; Expo wiring and advanced adapters pending | `backend/test/batch-a-http.test.ts`, `backend/test/batch-a-postgres.test.ts`, `backend/test/notification-crud.test.ts`; 19 files / 27 tests with PostgreSQL 16, typecheck/build passed |
| Batch B | M06 document metadata CRUD; M07 assignment CRUD/submission; M08 quiz CRUD/attempt; M09 grade CRUD/published list | backend core accepted; binary storage/auto-grading/Expo wiring pending | `backend/test/batch-b-postgres.test.ts`; 20 files / 28 tests with PostgreSQL 16, typecheck/build passed |
| Pha 1 | M01 auth/verification/reset; M02 profile; M03 course/enrollment; M04 schedule; M05 group CRUD | backend core accepted with local code delivery mock; Expo wiring pending | `backend/test/identity-postgres.test.ts`, `backend/test/phase1-postgres.test.ts`; 22 files / 30 tests against PostgreSQL 16 |

## Backend 12-module rollup

| Module | Core backend endpoint family | PostgreSQL evidence | Advanced/local mock or remaining integration |
|---|---|---|---|
| M01 Identity | register, verify, login, refresh, logout, password change/reset, account deactivation | `identity-postgres.test.ts` | Email code surfaced in local/test; production SMTP delivery adapter pending; SSO/MFA mocked |
| M02 Profile | self read/upsert/delete | `phase1-postgres.test.ts` | avatar binary storage pending |
| M03 Academic | admin course CRUD, enrollment, student catalog | `phase1-postgres.test.ts` | external academic sync pending |
| M04 Schedule | personal event CRUD, course-session create/update/delete, enrolled range read | `phase1-postgres.test.ts` | external calendar sync/reminders pending |
| M05 Groups | group CRUD, join/leave, owner/membership boundaries | `phase1-postgres.test.ts` | realtime collaboration in M10 pending |
| M06 Documents | metadata CRUD/search, owner scope | `batch-b-postgres.test.ts` | binary S3/storage adapter pending |
| M07 Assignments | authoring CRUD, enrolled submission | `batch-b-postgres.test.ts` | plagiarism/annotation pending |
| M08 Assessments | quiz CRUD, enrolled attempt | `batch-b-postgres.test.ts` | question engine/proctoring pending |
| M09 Grades | grade CRUD, student published list | `batch-b-postgres.test.ts` | automatic grading/analytics pending |
| M10 Collaboration | activity/task/chat persisted posts with membership guard | `batch-a-postgres.test.ts` | realtime delivery/presence pending |
| M11 Notifications | list/create/read/delete, admin create guard | `notification-crud.test.ts`; migration in PostgreSQL | push/broadcast fan-out pending |
| M12 Administration | user/role/status CRUD, settings CRUD, audit log | `batch-a-postgres.test.ts` | SSO/backup orchestration pending |

Backend core status in this table does not mean 100 Figma screens are connected. Expo integration and UAT remain separate work.

## Pha 2 — Batch 1 Expo API wiring (verified against `src/registry/screens.ts`)

The 100 numbered screen IDs and Vietnamese titles are controlled in `src/registry/screens.ts`; `__tests__/screen-registry-test.ts` enforces 100 unique, ordered entries. API presence here means the screen calls the backend; it does not imply device UAT or complete business flow.

| Screen IDs | Module | Current Expo status | Evidence / remaining gap |
|---|---|---|---|
| u02, u19–u22, u54, u56, a61, a63 | M01 | API connected | `CoreScreens.tsx`, `AuthScreens.tsx`, `ProfileScreens.tsx`, `AdminDashboardScreens.tsx`; local email reset code and real device UAT pending |
| u23, a62 | M01 | blocked by advanced server integration | MFA/SSO server contract unavailable; a62 no longer simulates successful authentication |
| u18, u24, u50–u51 | M02 | partial | u18/u50/u51 read or save profile; u24 still static |
| u53, u55, a98–a100 | M01/M02 | partial | a98 profile read, a99 password change and a100 logout connected; preference persistence pending |
| u13, u52, a74–a76 | M03 | API connected/partial | enrolled catalog and admin course list/create/update/detail/delete call backend; student self-enrollment endpoint absent |
| a77–a78 | M03 | pending | lecturer/section persistence absent in backend |
| u04, u25, u27 | M04 | API connected | schedule range read and personal event create; device UAT pending |
| u26, u30, a79–a80 | M04 | partial | u26 shows selected API event, a80 creates course session; reminder preferences and admin schedule list still static |
| u28–u29 | M04/M08 | pending | exam date/detail mapping to quiz contract not implemented |
| u03, a64 | Cross-module | pending | dashboard cards still use static values |

No Batch 1 completion claim until pending rows are resolved, the Expo typecheck/lint/Jest gate passes after final edits, and flows receive runtime verification.

## Pha 2 — Batch 2 Expo M05–M07

The screen IDs below use the 100-screen registry as the control list. A connected status means an authenticated HTTP call exists. The UI must not report success when the server contract cannot perform the action.

| Screens | Requirement | Status | Code / remaining work |
|---|---|---|---|
| u10–u11, u31, u33, u37 | M05 group list, join, create, update, leave | API connected | `CoreScreens.tsx`, `GroupScreens.tsx`; navigation carries selected group ID; owner cannot leave until ownership transferred |
| u05, u15–u16, u32, u34–u36 | M05 group board, invite code, member roster, activity/chat/report | partial | API group/post/member reads and chat/task post writes connected. Transfer ownership, realtime, task status/progress and email invitation lack backend contracts; `group-members-postgres.test.ts` checks roster access |
| u08, u14, u44–u48 | M06 document metadata list/detail/search/create | partial | `CoreScreens.tsx`, `DocumentScreens.tsx`; binary upload/download, bookmarks and cross-owner sharing absent; u45 stores metadata only and reports this explicitly |
| u49 | M06 document sharing | partial read only | Selected document metadata loads; no share or permission endpoint. UI no longer claims real sharing. |
| u07, u12, u38, u40–u43 | M07 assignment list/detail/edit/delete/deadlines/submit | partial | `CoreScreens.tsx`, `TaskScreens.tsx`; CRUD edits need editor role, submission is real; attachment bytes, subtask/status and personal task contracts absent |
| u06, u39 | M07/M10 group task post and assignment comments | partial | u06 persists a `task` group post; u39 reads/posts persisted assignment comments through migration `0014_assignment_comments.sql`. Group task has no editable status or association with assignment. |
| a82–a84 | M05 admin group list/detail/dissolve | API connected/partial | Admin role guarded list/member/delete endpoints; notify owner and archived dissolve semantics remain unavailable |
| a85–a87 | M06 admin document list/moderation/storage | partial | Admin role guarded metadata list, PostgreSQL backed approve/reject (`0015_document_moderation.sql`) and MIME counts connected; binary storage capacity and faculty stats unavailable |
| a74–a80, a81 | Academic/admin overlaps | pending in Batch 1 or later batches | No claim of API completion in this batch |

### Batch 2 core-first closure (2026-12-11)

| Screens | Requirement | Status | Code and verification |
|---|---|---|---|
| u14, u46 | Save/remove and list document bookmarks | Connected | `0016_batch2_core.sql` persists account/document bookmark; `DocumentActions.bookmark/unbookmark/bookmarks`, `CoreScreens.tsx`, `DocumentScreens.tsx`; `batch2-core-postgres.test.ts` |
| u49 | Share document metadata with a group and permission | Connected | `document_shares` has group/permission/owner; owner and member access guards; `DocumentScreens.tsx`; PostgreSQL sharing test |
| u05, u16 | Move group tasks through todo/in progress/done | Connected | `group_posts.task_status`, PATCH status endpoint and three live Kanban columns in `CoreScreens.tsx`; PostgreSQL status/access test |
| u45, u14, u49 | Sample file upload/download contract | Advanced mocked | `/documents/mock-upload` persists metadata; `/documents/:id/mock-download` returns a sample data URL; UI labels sample behavior. Physical file bytes/storage remain `// TODO: [ADVANCED - MOCKED]` |
| u32 | Email invitation contract | Advanced mocked | `group_invitations` stores address and `queued_mock` status; UI reports recorded invitation and instructs sharing group code; SMTP delivery remains `// TODO: [ADVANCED - MOCKED]` |

The original partial rows above retain broader gaps (ownership transfer, realtime, assignment attachments/subtasks, storage capacity and admin stats) and do not become complete by this closure. The two external integration mocks in this batch are **physical file upload/download (priority high)** and **email invitation delivery (priority medium)**. `__tests__/api-client-test.ts` checks the five new client contracts; `backend/test/batch2-core-postgres.test.ts` checks persistence and access. Final local gate: Expo `npx tsc --noEmit`, `npm run lint`, Jest **8/8**; backend PostgreSQL Vitest **35/35**, `npm run typecheck`, `npm run build`. Runtime visual walkthrough on a device is still outstanding.

## Pha 2 — Batch 3 Expo M08–M10

The 100-screen registry has no separate grade screen. Published grades are presented in U28 and in the related U29 detail when a grade category equals the quiz title. Quiz questions, automatic scoring, proctoring and realtime group delivery remain advanced work; the basic quiz attempt stores a text response through the current backend contract. This batch does not claim a complete question engine or independent grade management UI.

| Screens | Module | API state | Evidence and limits |
|---|---|---|---|
| u28–u29 | M08/M09 | Connected | `ScheduleScreens.tsx` lists enrolled quizzes, fetches selected quiz, submits answer and lists published grades. Loading/empty/error states. `api-client-test.ts` verifies list, grade and attempt request contracts. |
| a81 | M08 | Connected core | `AdminOpsScreens.tsx` loads all quizzes through RBAC guarded `/admin/quizzes`, loads course choices, creates/renames/deletes quiz. `batch-b-postgres.test.ts` verifies admin list, update and student 403. Opening/closing times can be set on create; backend update currently changes title only. |
| u05–u06, u16 | M10 | Connected core | `CoreScreens.tsx` reads persisted group task posts, creates task, moves todo/in progress/done and calculates progress from server status. PostgreSQL status/access test in `batch2-core-postgres.test.ts`. |
| u34–u36 | M10 | Connected core | `GroupScreens.tsx` reads activity/chat, writes activity/chat through group post contract and derives report counts from persisted posts/status. Loading/error states; realtime transport and per-member analytics remain unavailable. |
| u10–u11, u15, u31–u33, u37; a82–a84 | M05/M10 overlap | Existing API connected | Group list/join/member/create/settings/invite/leave and admin list/detail/dissolve from Batch 2. Invite email delivery remains mocked; transfer ownership remains unavailable. |

Batch 3 acceptance run on 2026-12-11: Expo `npx tsc --noEmit` passed, `npm run lint` passed, Jest **10/10** passed. Backend PostgreSQL Vitest **35/35** passed, `npm run typecheck` and `npm run build` passed; `git diff --check` clean. The new PostgreSQL admin quiz test exposed and fixed a Zod `.pick()` call on a refined schema in `QuizService.update`. Device visual UAT remains pending.

## Pha 2 — Batch 4 toàn dự án (kiểm kê ngày 2026-12-11)

**Acceptance status: DONE MVP PHASE (accepted scope, 2026-12-11).** Registry and Jest confirm 100 component screens exist. Static source inspection finds 90 screens containing a direct `api.` call and 10 without one. This is an inventory signal, **not** an API completion percentage: a direct call does not prove every control or data field is connected. Earlier partial rows above are historical and are superseded where the table below gives newer evidence. The user accepted automated quality gates for MVP and waived the 100-flow device/Figma walkthrough at this stage. This status does not claim the complete project or advanced integrations are done.

| Screens / requirement | Current evidence | Acceptance gap |
|---|---|---|
| u17; a88–a90 | Inbox read/delete, PostgreSQL broadcast fan-out/history (`0017_notification_broadcasts.sql`), persisted template settings; `notification-broadcast-postgres.test.ts` | Push/email/SMS and audience by faculty/class mocked; no device UAT |
| u58; a91–a93 | PostgreSQL feedback create/read/status/reply (`0018_feedback.sql`), admin audit API; `feedback-postgres.test.ts` | Image attachments and outbound reply email mocked; audit covers only implemented events |
| a67–a73, a94, a97–a100 | Admin users list/create/update/lock and role RBAC; CSV pasted rows call real create API; system toggles save settings; admin roster/profile/auth connected | Granular permissions absent; CSV physical picker, trust-device management and super-admin invitation email absent |
| a95–a96 | SSO/backup configuration and request timestamps persist through settings | No real SSO handshake, backup artifact or restore; UI labels requests as unexecuted mock |
| u03, a64–a66 | Student dashboard reads profile/schedule/assignments/groups/notifications; admin dashboard reads users/groups/documents/feedback/audit; CSV preview uses real API | Audit endpoint returns at most 100 rows, not full analytics; PDF/Excel export and email delivery absent |
| u26, u30, u53, u55 | Personal reminders, appearance and per-session note/reminder flag persist in `0019_user_preferences.sql`; theme selection restores/saves via SecureStore and applies to root/status bar and screen primitives; `preferences-postgres.test.ts`, `local-theme-test.tsx`, `dark-palette-test.tsx` | Notification delivery adapters remain advanced; session reminder flag has no delivery worker |
| u13; a77–a80 | `0020_class_sections.sql` and `0021_section_enrollments.sql` persist section management plus student enrolment; enrolled course members list/join/leave sections under capacity and open status; admin course-session list/edit/delete; `sections-postgres.test.ts` covers PostgreSQL mutation/guards/capacity and `api-client-test.ts` covers client verbs | Timetable, section editing and student enrolment lack device walkthrough |
| u01, u09, u05, u16, u48, u57, u59, u60; a73, u42 | Splash/onboarding/navigation/status/filter screens use shared API data or route to API-backed screens; offline retry now checks profile endpoint; task/user filters apply to API lists | Offline cache is not implemented |
| u07, u43 | Enrolled student starts an assignment through `/assignments/:id/start`, using existing `assignment_submissions.status='draft'`; list/detail display persisted draft/submitted status; `batch-b-postgres.test.ts` checks enrollment guard and that start does not reverse submission | Physical draft content/attachments still depend on storage adapter; device walkthrough pending |
| u23, a62 | MFA/FaceID screens explicitly identify unavailable adapter; hard-coded OTP removed | Real MFA enrolment/verification, backup codes and FaceID still absent |

### Phân loại 10 màn hình không gọi API trực tiếp — MVP

| Screen | Trạng thái MVP | Bằng chứng / quyết định |
|---|---|---|
| u01 Splash | UI-ONLY (DONE) | Chỉ điều hướng sang onboarding hoặc cổng admin; `CoreScreens.tsx` |
| u09 Onboarding | UI-ONLY (DONE) | Nội dung giới thiệu và điều hướng đăng nhập; `CoreScreens.tsx` |
| u05 Group Board | API VIA SHARED VIEW (DONE) | `KanbanBoardView` gọi `api.groups.get/posts/updateTaskStatus`; `CoreScreens.tsx` |
| u16 Group Board Synced | API VIA SHARED VIEW (DONE) | Dùng cùng `KanbanBoardView`, không nhân đôi lời gọi API; `CoreScreens.tsx` |
| u42 Task Filter | UI-ONLY (DONE) | Ghi điều kiện deadline vào navigation state, U43 lọc danh sách `api.assignments.list`; `TaskScreens.tsx` |
| u48 Search Home | UI-ONLY (DONE) | Ghi truy vấn và điều hướng U47, nơi kết quả đến từ API; `DocumentScreens.tsx` |
| u57 Help Support | UI-ONLY (DONE) | FAQ cố định có tìm kiếm nội bộ; liên kết hỗ trợ dẫn tới U58 ghi feedback vào API; `HelpStateScreens.tsx` |
| a73 Filter Users | UI-ONLY (DONE) cho trạng thái | Chuyển bộ lọc trạng thái vào A67 dùng `api.admin.users`; bộ lọc khoa/khóa thiếu contract, bỏ giá trị K23 mẫu và chuyển sang [ADVANCED-MOCKED.md](ADVANCED-MOCKED.md) P2; `AdminUserScreens.tsx` |
| u23 Account Security | ADVANCED-MOCKED (P1) | FaceID/TOTP chưa có adapter; màn hình nêu rõ không khả dụng và tiếp tục hồ sơ bằng mật khẩu; `AuthScreens.tsx` |
| a62 Admin 2FA | ADVANCED-MOCKED (P1) | TOTP/backup code chưa có adapter; không xác thực bằng mã mẫu; `AdminDashboardScreens.tsx` |

**Deferred beyond accepted MVP:** review of remaining hard-coded default form values and controls outside the 10-screen audit; end-to-end walkthrough of all 100 Figma frames on a running Expo device. The previous Batch 1 and Batch 2 partial items also require re-audit before a full-project claim. Passing typecheck/lint/Jest proves code quality, not full screen coverage.

Source examples still requiring per-control review: `CoreScreens.tsx` U06 shows fixed member names and a fixed deadline with placeholder actions; `TaskScreens.tsx` U40 has a preset draft note and manager-notification checkbox; `ScheduleScreens.tsx` U27 has a preset location; `GroupScreens.tsx` U31 has a preset deadline. `AdminDashboardScreens.tsx` A66 export options and `AdminCommsScreens.tsx` A88 scheduling/email toggles currently exceed the implemented contract. These controls are **not** accepted as real API flows merely because their screen also calls an API. The unused `src/data/mockData.ts` and unused navigation demo chat/comment state were removed in this batch.

The single prioritized advanced-integration list is [ADVANCED-MOCKED.md](ADVANCED-MOCKED.md).

### MVP automated quality gate (2026-12-11)

| Gate | Command | Observed result |
|---|---|---|
| Backend PostgreSQL tests | `DATABASE_URL=postgres://…@127.0.0.1:5433/studymate npm test -- --run` in `backend` | 30 files, 39 tests passed, including section and notification broadcast persistence/guards |
| Backend types/build | `npm run typecheck`, `npm run build` in `backend` | Both exit 0 |
| Backend runtime smoke | `npm start` on port 3101, then `GET /health` | HTTP 200, `{"status":"ok","service":"studymate-backend"}`; build config corrected to emit `dist/main.js` |
| Expo types/lint/Jest | `npx tsc --noEmit`, `npm run lint`, `npm test -- --runInBand` | Exit 0; Jest 3 suites, 19 tests passed |
| Patch hygiene | `git diff --check` | Exit 0 |

These automated gates have no device or Figma visual assertion. The user waived that walkthrough for MVP. Full-project acceptance remains separate from **DONE MVP PHASE**.

## P2 — Complete Dark Palette (2026-12-11)

**Implementation status: DONE (code and automated gates).** This closes the P2 dark palette item in [ADVANCED-MOCKED.md](ADVANCED-MOCKED.md); it does not change the status of other advanced integrations or imply a device walkthrough was performed.

| Acceptance criterion | Evidence | Status |
|---|---|---|
| Sáng, Tối, Tự động persist and system mode responds | `local-theme.ts`, `NavigationContext.tsx`, `App.tsx`; SecureStore restoration and mode resolution tests | DONE |
| Root and native system surface follow the selected mode | `App.tsx` sets `StatusBar` and `expo-system-ui` root background; `app.json` uses `userInterfaceStyle: automatic`; SDK 58 compatible `expo-system-ui` installed | DONE |
| All 100 screen components receive foreground/background/border colors | `themed-native.tsx` applies role-specific colors at render time, including styles created at module load; all 14 screen source files and both shared component files import it; no direct native color component imports remain there | DONE |
| Inputs, switches, icons, gradients, cards and overlays respond to mode | Themed primitives and `dark-palette-test.tsx` verify static/inline styles, live mode switch, native gradient/switch props and representative student/admin screens | DONE |
| Readable dark semantic colors | `dark-palette-test.tsx` checks primary, secondary, muted, link and white action text against dark surfaces at ≥4.5:1 | DONE for tested semantic pairs |
| Full registry opens in dark mode | `dark-screen-registry-test.tsx` mounts all 100 registered components with network requests held pending | DONE for initial render; loaded-data layouts are not covered by this test |
| Android/iOS bundle generation | `npx expo export --platform android` and `--platform ios` both completed | DONE |
| Native visual/interaction walkthrough | Pixel_7 Android emulator booted and appeared in `adb devices`; Expo Go installation did not complete, and `adb shell screencap` stalled. No app screenshot or interaction evidence was captured | NOT VERIFIED; separate visual UAT remains |

### P2 final automated gate

| Gate | Observed result |
|---|---|
| Expo typecheck and lint | `npx tsc --noEmit`, `npm run lint`: both exit 0 |
| Expo Jest | 5 suites, 26 tests passed, including 100 dark screen initial renders and live theme switching |
| Expo native bundle | Android and iOS `npx expo export` both exit 0 after the system UI update |
| Backend regression | PostgreSQL Vitest 30 files/39 tests passed twice after replacing broadcast fan-out's two-query account selection with a row-locking CTE; backend typecheck and build exit 0 |
| Patch hygiene | `git diff --check` exits 0 |

## Local basic functional QA setup (2026-12-11)

Kịch bản thao tác và mẫu ghi lỗi: [BASIC-FUNCTIONAL-TEST.md](../qa/BASIC-FUNCTIONAL-TEST.md).

| Gate | Evidence | Status |
|---|---|---|
| Services | Docker PostgreSQL healthy; backend `/health` HTTP 200 on localhost and LAN; Expo Metro LAN HTTP 200; Android Metro bundle HTTP 200 (5,638,564 bytes) | PASS for host/LAN requests |
| PostgreSQL QA fixture | 2 QA accounts verified; student profile, QA101 course/enrollment, group, event, assignment and mock document created via real HTTP API; SQL count confirmed persisted accounts/profile/course/group | PASS |
| Core HTTP behavior | Login returned student/super_admin roles; profile, course, group, event, assignment and document reads returned created data; student admin request returned 403; wrong password returned 401; invalid registration returned 400 | PASS |
| Device UI walkthrough T01–T13 | No physical device connected; previous Android emulator could not complete Expo Go installation | NOT RUN — user test scripts prepared, no UI pass claim |
