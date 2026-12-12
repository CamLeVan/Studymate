import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { Pool } from 'pg';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../src/shared/http/app.js';
import { readEnvironment } from '../src/shared/config/env.js';
import { applyMigrations } from '../src/shared/database/migration-runner.js';
import { AuthService } from '../src/modules/identity/application/auth-service.js';
import { PgAccountRepository } from '../src/modules/identity/infrastructure/pg-account-repository.js';
import { PgSessionRepository } from '../src/modules/identity/infrastructure/pg-session-repository.js';
import { PgCodeRepository } from '../src/modules/identity/infrastructure/pg-code-repository.js';
import { generateTotpCode } from '../src/modules/identity/domain/totp.js';
import { ProfileService } from '../src/modules/profile/application/profile-service.js';
import { PgProfileRepository } from '../src/modules/profile/infrastructure/pg-profile-repository.js';
import { PreferenceService } from '../src/modules/profiles/application/preference-service.js';
import { PgPreferenceRepository } from '../src/modules/profiles/infrastructure/pg-preference-repository.js';
import { CourseService } from '../src/modules/academic/application/course-service.js';
import { PgCourseRepository } from '../src/modules/academic/infrastructure/pg-course-repository.js';
import { ScheduleService } from '../src/modules/schedule/application/schedule-service.js';
import { PgScheduleRepository } from '../src/modules/schedule/infrastructure/pg-schedule-repository.js';
import { GroupService } from '../src/modules/groups/application/group-service.js';
import { PgGroupRepository } from '../src/modules/groups/infrastructure/pg-group-repository.js';
import { CollaborationService } from '../src/modules/groups/application/collaboration-service.js';
import { PgCollaborationRepository } from '../src/modules/groups/infrastructure/pg-collaboration-repository.js';
import { AssignmentService } from '../src/modules/assignments/application/assignment-service.js';
import { PgAssignmentRepository } from '../src/modules/assignments/infrastructure/pg-assignment-repository.js';
import { DocumentService } from '../src/modules/documents/application/document-service.js';
import { PgDocumentRepository } from '../src/modules/documents/infrastructure/pg-document-repository.js';
import { UserService } from '../src/modules/admin/application/user-service.js';
import { PgUserRepository } from '../src/modules/admin/infrastructure/pg-user-repository.js';
import { SmtpMailSender } from '../src/shared/mail/smtp-client.js';
import { S3ObjectStorage } from '../src/shared/storage/s3-client.js';

const url = process.env.DATABASE_URL;
const pool = url ? new Pool({ connectionString: url }) : undefined;
let app: FastifyInstance | undefined;
afterAll(async () => { await app?.close(); await pool?.end(); });

describe.skipIf(!pool)('Group A & B PostgreSQL + local services E2E', () => {
  it('covers ownership transfer, register displayName/resend, TOTP, sessions, extras, MinIO and Mailpit', async () => {
    if (!pool) throw new Error('DATABASE_URL required');
    await applyMigrations(pool);

    const env = readEnvironment({
      NODE_ENV: 'test',
      LOG_LEVEL: 'fatal',
      JWT_SECRET: 'a-test-secret-that-is-at-least-thirty-two-characters',
      DATABASE_URL: url,
      SMTP_URL: process.env.SMTP_URL ?? 'smtp://127.0.0.1:1025',
      S3_ENDPOINT: process.env.S3_ENDPOINT ?? 'http://127.0.0.1:9000',
      S3_REGION: 'us-east-1',
      S3_BUCKET: 'studymate',
      S3_ACCESS_KEY: process.env.S3_ACCESS_KEY ?? 'studymate',
      S3_SECRET_KEY: process.env.S3_SECRET_KEY ?? 'studymate_local_only',
    });
    const mail = new SmtpMailSender(env.SMTP_URL);
    const storage = new S3ObjectStorage({
      endpoint: env.S3_ENDPOINT,
      region: env.S3_REGION,
      bucket: env.S3_BUCKET,
      accessKey: env.S3_ACCESS_KEY,
      secretKey: env.S3_SECRET_KEY,
    });
    const profileService = new ProfileService(new PgProfileRepository(pool));
    app = await buildApp(env, {
      authService: new AuthService(
        new PgAccountRepository(pool),
        new PgSessionRepository(pool),
        new PgCodeRepository(pool),
        { mail, saveProfile: async (id, displayName) => { await profileService.save(id, { displayName }); } },
      ),
      profileService,
      preferenceService: new PreferenceService(new PgPreferenceRepository(pool)),
      courseService: new CourseService(new PgCourseRepository(pool)),
      scheduleService: new ScheduleService(new PgScheduleRepository(pool)),
      groupService: new GroupService(new PgGroupRepository(pool), mail),
      collaborationService: new CollaborationService(new PgCollaborationRepository(pool)),
      assignmentService: new AssignmentService(new PgAssignmentRepository(pool)),
      documentService: new DocumentService(new PgDocumentRepository(pool), storage),
      userService: new UserService(new PgUserRepository(pool)),
    });

    const u1Email = `owner-${randomUUID()}@test.local`;
    const u2Email = `member-${randomUUID()}@test.local`;
    const pw = 'StrongPassword!2026';

    // 1. Register with displayName + resend verification + verify + login
    const r1 = await app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: u1Email, password: pw, displayName: 'Owner Name' } });
    expect(r1.statusCode).toBe(201);
    const resent = await app.inject({ method: 'POST', url: '/api/v1/auth/resend-verification', payload: { email: u1Email } });
    expect(resent.statusCode).toBe(200);
    expect(resent.json().verificationCode).toBeTruthy();
    expect((await app.inject({ method: 'POST', url: '/api/v1/auth/verify-email', payload: { code: resent.json().verificationCode } })).statusCode).toBe(204);

    const r2 = await app.inject({ method: 'POST', url: '/api/v1/auth/register', payload: { email: u2Email, password: pw, displayName: 'Member Name' } });
    expect(r2.statusCode).toBe(201);
    expect((await app.inject({ method: 'POST', url: '/api/v1/auth/verify-email', payload: { code: r2.json().verificationCode } })).statusCode).toBe(204);

    const l1 = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email: u1Email, password: pw } });
    const l2 = await app.inject({ method: 'POST', url: '/api/v1/auth/login', payload: { email: u2Email, password: pw } });
    const h1 = { authorization: `Bearer ${l1.json().accessToken}` };
    const h2 = { authorization: `Bearer ${l2.json().accessToken}` };
    const u1Id = l1.json().account.id as string;
    const u2Id = l2.json().account.id as string;

    // Profile was auto-created from register displayName, and supports dateOfBirth/faculty/cohort
    const p1 = await app.inject({ method: 'GET', url: '/api/v1/me/profile', headers: h1 });
    expect(p1.statusCode).toBe(200);
    expect(p1.json().displayName).toBe('Owner Name');
    const p1Save = await app.inject({ method: 'PUT', url: '/api/v1/me/profile', headers: h1, payload: { displayName: 'Owner Name', dateOfBirth: '2004-05-12', faculty: 'CNTT', cohort: 'K22' } });
    expect(p1Save.statusCode).toBe(200);
    expect(p1Save.json().faculty).toBe('CNTT');
    expect(p1Save.json().cohort).toBe('K22');

    // 2. TOTP 2FA setup -> enable -> verify -> disable
    const setup = await app.inject({ method: 'POST', url: '/api/v1/auth/totp/setup', headers: h1 });
    expect(setup.statusCode).toBe(200);
    const totpCode = generateTotpCode(setup.json().secret);
    expect((await app.inject({ method: 'POST', url: '/api/v1/auth/totp/enable', headers: h1, payload: { code: '000000' } })).statusCode).toBe(400);
    expect((await app.inject({ method: 'POST', url: '/api/v1/auth/totp/enable', headers: h1, payload: { code: totpCode } })).statusCode).toBe(204);
    expect((await app.inject({ method: 'GET', url: '/api/v1/auth/totp', headers: h1 })).json().enabled).toBe(true);
    expect((await app.inject({ method: 'POST', url: '/api/v1/auth/totp/verify', headers: h1, payload: { code: totpCode } })).statusCode).toBe(200);
    expect((await app.inject({ method: 'DELETE', url: '/api/v1/auth/totp', headers: h1 })).statusCode).toBe(204);

    // 3. Active sessions list & revoke
    const sessions = await app.inject({ method: 'GET', url: '/api/v1/auth/sessions', headers: h1 });
    expect(sessions.statusCode).toBe(200);
    expect(sessions.json().items.length).toBeGreaterThanOrEqual(1);
    const sid = sessions.json().items[0].id as string;
    expect((await app.inject({ method: 'DELETE', url: `/api/v1/auth/sessions/${sid}`, headers: h1 })).statusCode).toBe(204);

    // 4. Group ownership transfer & former owner leave + group task extras
    const grp = await app.inject({ method: 'POST', url: '/api/v1/groups', headers: h1, payload: { name: 'Transfer Group', dueAt: '2026-12-30T10:00:00Z', requireApproval: true } });
    expect(grp.statusCode).toBe(201);
    const gid = grp.json().id as string;
    expect((await app.inject({ method: 'POST', url: '/api/v1/groups/join', headers: h2, payload: { code: grp.json().inviteCode } })).statusCode).toBe(204);

    // Owner cannot leave before transfer
    expect((await app.inject({ method: 'DELETE', url: `/api/v1/groups/${gid}/membership`, headers: h1 })).statusCode).toBe(404);
    // Non-owner cannot transfer
    expect((await app.inject({ method: 'PATCH', url: `/api/v1/groups/${gid}/owner`, headers: h2, payload: { newOwnerAccountId: u2Id } })).statusCode).toBe(404);
    // Owner transfers to member u2
    expect((await app.inject({ method: 'PATCH', url: `/api/v1/groups/${gid}/owner`, headers: h1, payload: { newOwnerAccountId: u2Id } })).statusCode).toBe(204);
    // Post task with assigneeId, dueAt, attachmentUrl
    const post = await app.inject({ method: 'POST', url: `/api/v1/groups/${gid}/posts`, headers: h2, payload: { kind: 'task', body: 'Finish slides', assigneeId: u1Id, dueAt: '2026-12-25T10:00:00Z', attachmentUrl: 'https://figma.com/file/demo' } });
    expect(post.statusCode).toBe(201);
    expect(post.json().assigneeId).toBe(u1Id);
    expect(post.json().attachmentUrl).toBe('https://figma.com/file/demo');
    // Former owner can now leave!
    expect((await app.inject({ method: 'DELETE', url: `/api/v1/groups/${gid}/membership`, headers: h1 })).statusCode).toBe(204);

    // 5. Personal event with location + Preferences accessibility + Course term + Assignment note
    const ev = await app.inject({ method: 'POST', url: '/api/v1/me/events', headers: h1, payload: { title: 'Study', startsAt: '2026-12-20T08:00:00Z', endsAt: '2026-12-20T10:00:00Z', location: 'Thu vien tang 2' } });
    expect(ev.statusCode).toBe(201);
    expect(ev.json().location).toBe('Thu vien tang 2');

    const pref = await app.inject({ method: 'PUT', url: '/api/v1/me/preferences', headers: h1, payload: { appearance: { language: 'Tiếng Việt', theme: 'Tối', fontSize: 'Vừa', reducedMotion: true, highContrast: true } } });
    expect(pref.statusCode).toBe(200);
    expect(pref.json().appearance.reducedMotion).toBe(true);

    const adminToken = await app.jwt.sign({ sub: randomUUID(), roles: ['admin'] });
    const ah = { authorization: `Bearer ${adminToken}` };
    const course = await app.inject({ method: 'POST', url: '/api/v1/admin/courses', headers: ah, payload: { code: `T${randomUUID().slice(0, 6)}`, title: 'Term Course', credits: 3, term: 'HK2 26-27' } });
    expect(course.statusCode).toBe(201);
    expect(course.json().term).toBe('HK2 26-27');
    await app.inject({ method: 'POST', url: `/api/v1/admin/courses/${course.json().id}/enrollments`, headers: ah, payload: { accountId: u1Id } });
    const assign = await app.inject({ method: 'POST', url: '/api/v1/assignments', headers: ah, payload: { courseId: course.json().id, title: 'Draft Note Task' } });
    expect((await app.inject({ method: 'POST', url: `/api/v1/assignments/${assign.json().id}/start`, headers: h1, payload: { note: 'My saved draft note' } })).statusCode).toBe(204);
    const listAssign = await app.inject({ method: 'GET', url: '/api/v1/assignments', headers: h1 });
    expect(listAssign.json().items.find((a: { id: string }) => a.id === assign.json().id).submissionNote).toBe('My saved draft note');

    // 6. Real MinIO S3 upload & download
    const content = 'Hello real MinIO storage from StudyMate!';
    const up = await app.inject({ method: 'POST', url: '/api/v1/documents/upload', headers: h1, payload: { title: 'minio-test.txt', mimeType: 'text/plain', contentBase64: Buffer.from(content, 'utf8').toString('base64') } });
    expect(up.statusCode).toBe(201);
    expect(up.json().storageProvider).toBe('s3');
    const dl = await app.inject({ method: 'GET', url: `/api/v1/documents/${up.json().document.id}/mock-download`, headers: h1 });
    expect(dl.statusCode).toBe(200);
    expect(dl.json().mocked).toBe(false);
    const decoded = Buffer.from((dl.json().downloadUrl as string).split(',')[1]!, 'base64').toString('utf8');
    expect(decoded).toBe(content);

    // 7. Admin users includes faculty & cohort from profiles
    const admUsers = await app.inject({ method: 'GET', url: '/api/v1/admin/users', headers: ah });
    expect(admUsers.json().items.find((u: { id: string }) => u.id === u1Id).faculty).toBe('CNTT');
  });
});
