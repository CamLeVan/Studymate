import { randomUUID } from 'node:crypto';
import { readEnvironment } from '../shared/config/env.js';
import { createDatabasePool } from '../shared/database/pool.js';
import { applyMigrations } from '../shared/database/migration-runner.js';
import { hashPassword } from '../modules/identity/domain/password.js';
import { ProfileService } from '../modules/profile/application/profile-service.js';
import { PgProfileRepository } from '../modules/profile/infrastructure/pg-profile-repository.js';
import { CourseService } from '../modules/academic/application/course-service.js';
import { PgCourseRepository } from '../modules/academic/infrastructure/pg-course-repository.js';
import { ScheduleService } from '../modules/schedule/application/schedule-service.js';
import { PgScheduleRepository } from '../modules/schedule/infrastructure/pg-schedule-repository.js';
import { GroupService } from '../modules/groups/application/group-service.js';
import { PgGroupRepository } from '../modules/groups/infrastructure/pg-group-repository.js';
import { AssignmentService } from '../modules/assignments/application/assignment-service.js';
import { PgAssignmentRepository } from '../modules/assignments/infrastructure/pg-assignment-repository.js';
import { DocumentService } from '../modules/documents/application/document-service.js';
import { PgDocumentRepository } from '../modules/documents/infrastructure/pg-document-repository.js';

const environment = readEnvironment();
if (environment.NODE_ENV === 'production') {
  throw new Error('Refusing to run QA seed in production');
}
if (!environment.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

const STUDENT_EMAIL = process.env.QA_STUDENT_EMAIL ?? 'qa.student@local.test';
const ADMIN_EMAIL = process.env.QA_ADMIN_EMAIL ?? 'qa.admin@local.test';
const PASSWORD = process.env.QA_PASSWORD ?? 'StudyMateDemo!2026';

const pool = createDatabasePool(environment.DATABASE_URL);

async function upsertAccount(email: string, role: 'student' | 'super_admin'): Promise<string> {
  const existing = await pool.query<{ id: string }>('SELECT id FROM accounts WHERE email = $1', [email]);
  let id: string;
  const hash = await hashPassword(PASSWORD);
  if (existing.rows[0]) {
    id = existing.rows[0].id;
    await pool.query("UPDATE accounts SET password_hash = $1, status = 'active', updated_at = NOW() WHERE id = $2", [hash, id]);
  } else {
    id = randomUUID();
    await pool.query(
      "INSERT INTO accounts (id, email, password_hash, status, created_at, updated_at) VALUES ($1, $2, $3, 'active', NOW(), NOW())",
      [id, email, hash],
    );
  }
  await pool.query(
    'INSERT INTO account_roles (account_id, role_code, granted_at) VALUES ($1, $2, NOW()) ON CONFLICT DO NOTHING',
    [id, role],
  );
  return id;
}

try {
  await applyMigrations(pool);
  const studentId = await upsertAccount(STUDENT_EMAIL, 'student');
  const adminId = await upsertAccount(ADMIN_EMAIL, 'super_admin');

  const profileService = new ProfileService(new PgProfileRepository(pool));
  await profileService.save(studentId, { displayName: 'QA Student', bio: 'Local QA account' });
  await profileService.save(adminId, { displayName: 'QA Admin', bio: 'Local QA admin account' });

  const courseService = new CourseService(new PgCourseRepository(pool));
  const courses = await courseService.listAll();
  let qaCourse = courses.find((c) => c.code === 'QA101');
  if (!qaCourse) {
    qaCourse = await courseService.create({ code: 'QA101', title: 'Mon hoc kiem thu co ban', credits: 3 });
  }
  await courseService.enroll(qaCourse.id, studentId);

  const scheduleService = new ScheduleService(new PgScheduleRepository(pool));
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const tomorrowEnd = new Date(tomorrow.getTime() + 60 * 60 * 1000);
  const existingEvents = await scheduleService.list(studentId, {
    from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    to: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  });
  if (!existingEvents.some((e) => e.title === 'Lich QA co ban')) {
    await scheduleService.createPersonal(studentId, {
      title: 'Lich QA co ban',
      startsAt: tomorrow.toISOString(),
      endsAt: tomorrowEnd.toISOString(),
    });
  }

  const groupService = new GroupService(new PgGroupRepository(pool));
  const groups = await groupService.list(studentId);
  if (!groups.some((g) => g.name === 'Nhom QA co ban')) {
    await groupService.create(studentId, { name: 'Nhom QA co ban' });
  }

  const assignmentService = new AssignmentService(new PgAssignmentRepository(pool));
  const assignments = await assignmentService.list(studentId);
  if (!assignments.some((a) => a.title === 'Bai tap QA co ban')) {
    await assignmentService.create({
      courseId: qaCourse.id,
      title: 'Bai tap QA co ban',
      dueAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    });
  }

  const documentService = new DocumentService(new PgDocumentRepository(pool));
  const docs = await documentService.list(studentId, {});
  if (!docs.some((d) => d.title === 'Tai lieu QA co ban')) {
    await documentService.actions.mockUpload(studentId, { title: 'Tai lieu QA co ban', mimeType: 'text/plain' });
  }

  console.log('QA seed completed (local development only):');
  console.log(`  Student : ${STUDENT_EMAIL} / ${PASSWORD}`);
  console.log(`  Admin   : ${ADMIN_EMAIL} / ${PASSWORD} (super_admin)`);
  console.log(`  Course  : QA101 (${qaCourse.id}), adminId=${adminId}`);
} finally {
  await pool.end();
}
