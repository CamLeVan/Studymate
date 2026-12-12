import { readEnvironment } from './shared/config/env.js';
import { buildApp } from './shared/http/app.js';
import { createDatabasePool } from './shared/database/pool.js';
import { applyMigrations } from './shared/database/migration-runner.js';
import { PgAccountRepository } from './modules/identity/infrastructure/pg-account-repository.js';
import { PgCodeRepository } from './modules/identity/infrastructure/pg-code-repository.js';
import { PgSessionRepository } from './modules/identity/infrastructure/pg-session-repository.js';
import { AuthService } from './modules/identity/application/auth-service.js';
import { ProfileService } from './modules/profile/application/profile-service.js';
import { PgProfileRepository } from './modules/profile/infrastructure/pg-profile-repository.js';
import { CourseService } from './modules/academic/application/course-service.js';
import { PgCourseRepository } from './modules/academic/infrastructure/pg-course-repository.js';
import { ScheduleService } from './modules/schedule/application/schedule-service.js';
import { PgScheduleRepository } from './modules/schedule/infrastructure/pg-schedule-repository.js';
import { GroupService } from './modules/groups/application/group-service.js';
import { PgGroupRepository } from './modules/groups/infrastructure/pg-group-repository.js';
import { DocumentService } from './modules/documents/application/document-service.js';
import { PgDocumentRepository } from './modules/documents/infrastructure/pg-document-repository.js';
import { AssignmentService } from './modules/assignments/application/assignment-service.js';
import { PgAssignmentRepository } from './modules/assignments/infrastructure/pg-assignment-repository.js';
import { AssessmentService } from './modules/assessments/application/assessment-service.js';
import { PgAssessmentRepository } from './modules/assessments/infrastructure/pg-assessment-repository.js';
import { NotificationService } from './modules/notifications/application/notification-service.js';
import { PgNotificationRepository } from './modules/notifications/infrastructure/pg-notification-repository.js';
import { FeedbackService } from './modules/notifications/application/feedback-service.js';
import { PgFeedbackRepository } from './modules/notifications/infrastructure/pg-feedback-repository.js';
import { PreferenceService } from './modules/profiles/application/preference-service.js';
import { PgPreferenceRepository } from './modules/profiles/infrastructure/pg-preference-repository.js';
import { SectionService } from './modules/academic/application/section-service.js';
import { PgSectionRepository } from './modules/academic/infrastructure/pg-section-repository.js';
import { SettingsService } from './modules/admin/application/settings-service.js';
import { PgSettingsRepository } from './modules/admin/infrastructure/pg-settings-repository.js';
import { UserService } from './modules/admin/application/user-service.js';
import { PgUserRepository } from './modules/admin/infrastructure/pg-user-repository.js';
import { CollaborationService } from './modules/groups/application/collaboration-service.js';
import { PgCollaborationRepository } from './modules/groups/infrastructure/pg-collaboration-repository.js';
import { QuizService } from './modules/assessments/application/quiz-service.js';
import { PgQuizRepository } from './modules/assessments/infrastructure/pg-quiz-repository.js';
import { SmtpMailSender } from './shared/mail/smtp-client.js';
import { S3ObjectStorage } from './shared/storage/s3-client.js';

const environment = readEnvironment();
if (!environment.DATABASE_URL) throw new Error('DATABASE_URL is required to run the backend');
const pool = createDatabasePool(environment.DATABASE_URL);
await applyMigrations(pool);
const mailSender = new SmtpMailSender(environment.SMTP_URL);
const objectStorage = new S3ObjectStorage({
  endpoint: environment.S3_ENDPOINT,
  region: environment.S3_REGION,
  bucket: environment.S3_BUCKET,
  accessKey: environment.S3_ACCESS_KEY,
  secretKey: environment.S3_SECRET_KEY,
});
const profileService = new ProfileService(new PgProfileRepository(pool));
const app = await buildApp(environment, {
  authService: new AuthService(
    new PgAccountRepository(pool),
    new PgSessionRepository(pool),
    new PgCodeRepository(pool),
    { mail: mailSender, saveProfile: async (accountId, displayName) => { await profileService.save(accountId, { displayName }); } },
  ),
  profileService,
  preferenceService: new PreferenceService(new PgPreferenceRepository(pool)),
  courseService: new CourseService(new PgCourseRepository(pool)),
  sectionService: new SectionService(new PgSectionRepository(pool)),
  scheduleService: new ScheduleService(new PgScheduleRepository(pool)),
  groupService: new GroupService(new PgGroupRepository(pool), mailSender),
  documentService: new DocumentService(new PgDocumentRepository(pool), objectStorage),
  assignmentService: new AssignmentService(new PgAssignmentRepository(pool)),
  assessmentService: new AssessmentService(new PgAssessmentRepository(pool)),
  notificationService: new NotificationService(new PgNotificationRepository(pool)),
  feedbackService: new FeedbackService(new PgFeedbackRepository(pool)),
  settingsService: new SettingsService(new PgSettingsRepository(pool)),
  userService: new UserService(new PgUserRepository(pool)),
  collaborationService: new CollaborationService(new PgCollaborationRepository(pool)),
  quizService: new QuizService(new PgQuizRepository(pool)),
});

try {
  await app.listen({ port: environment.PORT, host: '0.0.0.0' });
} catch (error) {
  app.log.error(error);
  process.exitCode = 1;
  await app.close();
  await pool.end();
}
