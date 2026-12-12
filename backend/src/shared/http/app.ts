import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import Fastify, { type FastifyInstance, type FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import type { Environment } from '../config/env.js';
import { AuthService, AuthenticationError, RegistrationConflictError, type AccountRecord } from '../../modules/identity/application/auth-service.js';
import { z } from 'zod';
import { ProfileService } from '../../modules/profile/application/profile-service.js';
import { CourseService } from '../../modules/academic/application/course-service.js';
import { ScheduleService } from '../../modules/schedule/application/schedule-service.js';
import { GroupNotFoundError, GroupService } from '../../modules/groups/application/group-service.js';
import { DocumentService } from '../../modules/documents/application/document-service.js';
import { AssignmentService } from '../../modules/assignments/application/assignment-service.js';
import { AssessmentService } from '../../modules/assessments/application/assessment-service.js';
import { NotificationService } from '../../modules/notifications/application/notification-service.js';
import { FeedbackService } from '../../modules/notifications/application/feedback-service.js';
import { PreferenceService } from '../../modules/profiles/application/preference-service.js';
import { SectionService } from '../../modules/academic/application/section-service.js';
import { SettingsService } from '../../modules/admin/application/settings-service.js';
import { UserService } from '../../modules/admin/application/user-service.js';
import { CollaborationService, GroupAccessError } from '../../modules/groups/application/collaboration-service.js';
import { QuizService } from '../../modules/assessments/application/quiz-service.js';

export interface AppDependencies { authService?: AuthService; profileService?: ProfileService; preferenceService?: PreferenceService; courseService?: CourseService; sectionService?: SectionService; scheduleService?: ScheduleService; groupService?: GroupService; documentService?: DocumentService; assignmentService?: AssignmentService; assessmentService?: AssessmentService; notificationService?: NotificationService; feedbackService?: FeedbackService; settingsService?: SettingsService; userService?: UserService; collaborationService?: CollaborationService; quizService?: QuizService }

export async function buildApp(environment: Environment, dependencies: AppDependencies = {}): Promise<FastifyInstance> {
  const app = Fastify({ logger: { level: environment.LOG_LEVEL } });

  await app.register(cors, { origin: false });
  await app.register(jwt, { secret: environment.JWT_SECRET });
  // Mobile clients send Content-Type: application/json even on body-less PATCH/POST/DELETE; treat an empty body as undefined.
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (_request, body, done) => {
    const text = typeof body === 'string' ? body : body.toString('utf8');
    if (text.trim() === '') return done(null, undefined);
    try { done(null, JSON.parse(text)); } catch { const error = new Error('Invalid JSON body') as Error & { statusCode: number }; error.statusCode = 400; done(error, undefined); }
  });
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) return reply.status(400).send({ code: 'VALIDATION_ERROR', message: 'Invalid request', fieldErrors: error.flatten().fieldErrors });
    if (error instanceof RegistrationConflictError) return reply.status(409).send({ code: 'EMAIL_ALREADY_REGISTERED', message: error.message });
    if (error instanceof AuthenticationError) return reply.status(401).send({ code: 'INVALID_CREDENTIALS', message: error.message });
    if (error instanceof GroupNotFoundError) return reply.status(404).send({ code: 'GROUP_NOT_FOUND', message: error.message });
    if (error instanceof GroupAccessError) return reply.status(404).send({code:'GROUP_NOT_FOUND'});
    if (error instanceof Error && ['SUPER_ADMIN_REQUIRED','SELF_LOCK_FORBIDDEN','SELF_DELETE_FORBIDDEN'].includes(error.message)) return reply.status(403).send({code:error.message});
    if ((error as { statusCode?: number }).statusCode === 401) return reply.status(401).send({ code: 'UNAUTHENTICATED', message: 'A valid access token is required' });
    const clientStatus = (error as { statusCode?: number }).statusCode;
    if (clientStatus && clientStatus >= 400 && clientStatus < 500) return reply.status(clientStatus).send({ code: 'BAD_REQUEST', message: 'Invalid request' });
    app.log.error(error);
    return reply.status(500).send({ code: 'INTERNAL_ERROR', message: 'Unexpected server error' });
  });

  app.get('/health', async () => ({
    status: 'ok',
    service: 'studymate-backend',
  }));
  const identity=async(request:FastifyRequest)=>request.jwtVerify<{sub:string;roles:string[]}>();
  const editor=async(request:FastifyRequest,reply:import('fastify').FastifyReply)=>{const user=await identity(request);if(!user.roles.some(r=>r==='admin'||r==='super_admin'||r==='lecturer')){reply.status(403).send({code:'FORBIDDEN'});return undefined}return user};

  if (dependencies.authService) {
    const issueTokens = async (account: AccountRecord) => {
      const refresh = await dependencies.authService!.createRefreshSession(account);
      const accessToken = await app.jwt.sign({ sub: account.id, roles: account.roles }, { expiresIn: '15m' });
      return { accessToken, refreshToken: refresh.refreshToken, tokenType: 'Bearer', expiresIn: 900, account: { id: account.id, email: account.email, roles: account.roles } };
    };
    app.post('/api/v1/auth/register', async (request, reply) => {
      const account = await dependencies.authService!.register(request.body);
      const {verificationCode,...safeAccount}=account;
      return reply.status(201).send({ account:safeAccount,...(environment.NODE_ENV==='production'?{}:{verificationCode}) });
    });
    app.post('/api/v1/auth/verify-email',async(request,reply)=>{const {code}=z.object({code:z.string()}).parse(request.body);await dependencies.authService!.verifyEmail(code);return reply.status(204).send()});
    app.post('/api/v1/auth/resend-verification',async(request)=>{const {email}=z.object({email:z.email()}).parse(request.body);const verificationCode=await dependencies.authService!.resendVerification(email);return environment.NODE_ENV==='production'?{accepted:true}:{accepted:true,verificationCode}});
    app.get('/api/v1/auth/totp',async(request)=>{const actor=await identity(request);return dependencies.authService!.getTotpStatus(actor.sub)});
    app.post('/api/v1/auth/totp/setup',async(request)=>{const actor=await identity(request);return dependencies.authService!.setupTotp(actor.sub)});
    app.post('/api/v1/auth/totp/enable',async(request,reply)=>{const actor=await identity(request);const {code}=z.object({code:z.string()}).parse(request.body);return (await dependencies.authService!.enableTotp(actor.sub,code))?reply.status(204).send():reply.status(400).send({code:'INVALID_TOTP',message:'Invalid 6-digit code'})});
    app.post('/api/v1/auth/totp/verify',async(request,reply)=>{const actor=await identity(request);const {code}=z.object({code:z.string()}).parse(request.body);return (await dependencies.authService!.verifyTotp(actor.sub,code))?{valid:true}:reply.status(401).send({code:'INVALID_TOTP',message:'Invalid 6-digit code'})});
    app.delete('/api/v1/auth/totp',async(request,reply)=>{const actor=await identity(request);await dependencies.authService!.disableTotp(actor.sub);return reply.status(204).send()});
    app.get('/api/v1/auth/sessions',async(request)=>{const actor=await identity(request);return {items:await dependencies.authService!.listSessions(actor.sub)}});
    app.delete('/api/v1/auth/sessions/:id',async(request,reply)=>{const actor=await identity(request);return (await dependencies.authService!.revokeSessionById(actor.sub,(request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.post('/api/v1/auth/password-reset/request',async(request)=>{const {email}=z.object({email:z.email()}).parse(request.body);const code=await dependencies.authService!.requestPasswordReset(email);return environment.NODE_ENV==='production'?{accepted:true}:{accepted:true,code}});
    app.post('/api/v1/auth/password-reset/confirm',async(request,reply)=>{const {code,password}=z.object({code:z.string(),password:z.string()}).parse(request.body);await dependencies.authService!.resetPassword(code,password);return reply.status(204).send()});
    app.put('/api/v1/auth/password',async(request,reply)=>{const actor=await identity(request);const {currentPassword,newPassword}=z.object({currentPassword:z.string(),newPassword:z.string()}).parse(request.body);await dependencies.authService!.changePassword(actor.sub,currentPassword,newPassword);return reply.status(204).send()});
    app.delete('/api/v1/auth/account',async(request,reply)=>{const actor=await identity(request);return (await dependencies.authService!.remove(actor.sub))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.post('/api/v1/auth/login', async (request) => {
      const payload = z.object({ email: z.string(), password: z.string() }).parse(request.body);
      const account = await dependencies.authService!.authenticate(payload.email, payload.password);
      return issueTokens(account);
    });
    app.post('/api/v1/auth/refresh', async (request) => {
      const payload = z.object({ refreshToken: z.string().min(32) }).parse(request.body);
      const refresh = await dependencies.authService!.rotateRefreshSession(payload.refreshToken);
      const accessToken = await app.jwt.sign({ sub: refresh.account.id, roles: refresh.account.roles }, { expiresIn: '15m' });
      return { accessToken, refreshToken: refresh.refreshToken, tokenType: 'Bearer', expiresIn: 900, account: { id: refresh.account.id, email: refresh.account.email, roles: refresh.account.roles } };
    });
    app.post('/api/v1/auth/logout', async (request, reply) => {
      const payload = z.object({ refreshToken: z.string().min(32) }).parse(request.body);
      await dependencies.authService!.revokeRefreshSession(payload.refreshToken);
      return reply.status(204).send();
    });
  }

  if (dependencies.profileService) {
    const authenticatedAccountId = async (request: FastifyRequest): Promise<string> => {
      const claims = await request.jwtVerify<{ sub: string }>();
      return claims.sub;
    };
    app.get('/api/v1/me/profile', async (request, reply) => {
      const profile = await dependencies.profileService!.get(await authenticatedAccountId(request));
      return profile ? profile : reply.status(404).send({ code: 'PROFILE_NOT_FOUND', message: 'Profile has not been created' });
    });
    app.put('/api/v1/me/profile', async (request) => {
      return dependencies.profileService!.save(await authenticatedAccountId(request), request.body);
    });
    app.delete('/api/v1/me/profile',async(request,reply)=>{const id=await authenticatedAccountId(request);return (await dependencies.profileService!.remove(id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  }

  if (dependencies.courseService) {
    app.get('/api/v1/me/courses', async (request) => {
      const claims = await request.jwtVerify<{ sub: string }>();
      return { items: await dependencies.courseService!.listForAccount(claims.sub, request.query) };
    });
    app.get('/api/v1/admin/courses',async(request,reply)=>{if(!await editor(request,reply))return reply;return {items:await dependencies.courseService!.listAll()}});
    app.post('/api/v1/admin/courses',async(request,reply)=>{if(!await editor(request,reply))return reply;return reply.status(201).send(await dependencies.courseService!.create(request.body))});
    app.get('/api/v1/admin/courses/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.courseService!.get((request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});
    app.put('/api/v1/admin/courses/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.courseService!.update((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/admin/courses/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return (await dependencies.courseService!.remove((request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.post('/api/v1/admin/courses/:id/enrollments',async(request,reply)=>{if(!await editor(request,reply))return reply;const {accountId}=z.object({accountId:z.string().uuid()}).parse(request.body);await dependencies.courseService!.enroll((request.params as {id:string}).id,accountId);return reply.status(204).send()});
    app.delete('/api/v1/admin/courses/:id/enrollments/:accountId',async(request,reply)=>{if(!await editor(request,reply))return reply;const {id,accountId}=request.params as {id:string;accountId:string};return (await dependencies.courseService!.unenroll(id,accountId))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  }

  if (dependencies.scheduleService) {
    app.get('/api/v1/me/schedule', async (request) => {
      const claims = await request.jwtVerify<{ sub: string }>();
      return { items: await dependencies.scheduleService!.list(claims.sub, request.query) };
    });
    app.post('/api/v1/me/events',async(request,reply)=>{const actor=await identity(request);return reply.status(201).send(await dependencies.scheduleService!.createPersonal(actor.sub,request.body))});
    app.put('/api/v1/me/events/:id',async(request,reply)=>{const actor=await identity(request);return await dependencies.scheduleService!.updatePersonal(actor.sub,(request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/me/events/:id',async(request,reply)=>{const actor=await identity(request);return (await dependencies.scheduleService!.removePersonal(actor.sub,(request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.post('/api/v1/admin/course-sessions',async(request,reply)=>{if(!await editor(request,reply))return reply;return reply.status(201).send(await dependencies.scheduleService!.createCourseSession(request.body))});
    app.put('/api/v1/admin/course-sessions/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.scheduleService!.updateCourseSession((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/admin/course-sessions/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return (await dependencies.scheduleService!.removeCourseSession((request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  }

  if (dependencies.groupService) {
    app.get('/api/v1/groups', async (request) => {
      const claims = await request.jwtVerify<{ sub: string }>();
      return { items: await dependencies.groupService!.list(claims.sub) };
    });
    app.post('/api/v1/groups/join', async (request, reply) => {
      const claims = await request.jwtVerify<{ sub: string }>();
      await dependencies.groupService!.join(claims.sub, request.body);
      return reply.status(204).send();
    });
    app.post('/api/v1/groups',async(request,reply)=>{const actor=await identity(request);return reply.status(201).send(await dependencies.groupService!.create(actor.sub,request.body))});
    app.get('/api/v1/groups/:id',async(request,reply)=>{const actor=await identity(request);return await dependencies.groupService!.get(actor.sub,(request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});
    app.get('/api/v1/groups/:id/members',async(request)=>{const actor=await identity(request);return {items:await dependencies.groupService!.members(actor.sub,(request.params as {id:string}).id)}});
    app.get('/api/v1/groups/:id/invitations',async(request)=>{const actor=await identity(request);return {items:await dependencies.groupService!.invitations(actor.sub,(request.params as {id:string}).id)}});
    app.post('/api/v1/groups/:id/invitations',async(request,reply)=>{const actor=await identity(request);return reply.status(201).send(await dependencies.groupService!.invite(actor.sub,(request.params as {id:string}).id,request.body))});
    app.put('/api/v1/groups/:id',async(request,reply)=>{const actor=await identity(request);return await dependencies.groupService!.update(actor.sub,(request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/groups/:id',async(request,reply)=>{const actor=await identity(request);return (await dependencies.groupService!.remove(actor.sub,(request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/groups/:id/membership',async(request,reply)=>{const actor=await identity(request);return (await dependencies.groupService!.leave(actor.sub,(request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.patch('/api/v1/groups/:id/owner',async(request,reply)=>{const actor=await identity(request);return (await dependencies.groupService!.transferOwnership(actor.sub,(request.params as {id:string}).id,request.body))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.get('/api/v1/admin/groups',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return {items:await dependencies.groupService!.adminList()}});
    app.get('/api/v1/admin/groups/:id/members',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return {items:await dependencies.groupService!.adminMembers((request.params as {id:string}).id)}});
    app.delete('/api/v1/admin/groups/:id',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return (await dependencies.groupService!.adminRemove((request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  }
  if (dependencies.documentService) {
    app.get('/api/v1/me/document-bookmarks',async(request)=>{const actor=await identity(request);return {items:await dependencies.documentService!.actions.bookmarks(actor.sub)}});
    app.post('/api/v1/documents/:id/bookmark',async(request,reply)=>{const actor=await identity(request);return (await dependencies.documentService!.actions.bookmark(actor.sub,(request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/documents/:id/bookmark',async(request,reply)=>{const actor=await identity(request);return (await dependencies.documentService!.actions.unbookmark(actor.sub,(request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.post('/api/v1/documents/:id/shares',async(request,reply)=>{const actor=await identity(request);const share=await dependencies.documentService!.actions.share(actor.sub,(request.params as {id:string}).id,request.body);return share?reply.status(201).send(share):reply.status(404).send({code:'NOT_FOUND'})});
    app.get('/api/v1/documents/:id/shares',async(request)=>{const actor=await identity(request);return {items:await dependencies.documentService!.actions.shares(actor.sub,(request.params as {id:string}).id)}});
    app.post('/api/v1/documents/upload',async(request,reply)=>{const actor=await identity(request);return reply.status(201).send(await dependencies.documentService!.actions.upload(actor.sub,request.body))});
    app.post('/api/v1/documents/mock-upload',async(request,reply)=>{const actor=await identity(request);return reply.status(201).send(await dependencies.documentService!.actions.mockUpload(actor.sub,request.body))});
    app.get('/api/v1/documents/:id/mock-download',async(request,reply)=>{const actor=await identity(request);return await dependencies.documentService!.actions.mockDownload(actor.sub,(request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});
    app.get('/api/v1/admin/documents',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return {items:await dependencies.documentService!.adminList()}});
    app.patch('/api/v1/admin/documents/:id/moderation',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return await dependencies.documentService!.moderate((request.params as {id:string}).id,actor.sub,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.get('/api/v1/documents', async (request) => { const claims = await request.jwtVerify<{ sub: string }>(); return { items: await dependencies.documentService!.list(claims.sub, request.query) }; });
    app.get('/api/v1/documents/:id',async(request,reply)=>{const actor=await identity(request);return await dependencies.documentService!.get(actor.sub,(request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});
    app.post('/api/v1/documents',async(request,reply)=>{const actor=await identity(request);return reply.status(201).send(await dependencies.documentService!.create(actor.sub,request.body))});
    app.put('/api/v1/documents/:id',async(request,reply)=>{const actor=await identity(request);return await dependencies.documentService!.update(actor.sub,(request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/documents/:id',async(request,reply)=>{const actor=await identity(request);return (await dependencies.documentService!.remove(actor.sub,(request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  }
  if (dependencies.assignmentService) app.get('/api/v1/assignments', async (request) => { const claims = await request.jwtVerify<{ sub: string }>(); return { items: await dependencies.assignmentService!.list(claims.sub) }; });
  if(dependencies.assignmentService)app.post('/api/v1/assignments/:id/start',async(request,reply)=>{const actor=await identity(request);return (await dependencies.assignmentService!.start((request.params as {id:string}).id,actor.sub,request.body))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  if(dependencies.assignmentService){app.post('/api/v1/assignments',async(request,reply)=>{if(!await editor(request,reply))return reply;return reply.status(201).send(await dependencies.assignmentService!.create(request.body))});app.get('/api/v1/assignments/:id',async(request,reply)=>{const actor=await identity(request);return await dependencies.assignmentService!.getForAccount((request.params as {id:string}).id,actor.sub,actor.roles)??reply.status(404).send({code:'NOT_FOUND'})});app.put('/api/v1/assignments/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.assignmentService!.update((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});app.delete('/api/v1/assignments/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return (await dependencies.assignmentService!.remove((request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});app.post('/api/v1/assignments/:id/submit',async(request,reply)=>{const actor=await identity(request);return (await dependencies.assignmentService!.submit((request.params as {id:string}).id,actor.sub,request.body))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})})}
  if(dependencies.assignmentService){app.get('/api/v1/assignments/:id/comments',async(request,reply)=>{const actor=await identity(request);const items=await dependencies.assignmentService!.comments((request.params as {id:string}).id,actor.sub,actor.roles);return items?{items}:reply.status(404).send({code:'NOT_FOUND'})});app.post('/api/v1/assignments/:id/comments',async(request,reply)=>{const actor=await identity(request);const comment=await dependencies.assignmentService!.comment((request.params as {id:string}).id,actor.sub,actor.roles,request.body);return comment?reply.status(201).send(comment):reply.status(404).send({code:'NOT_FOUND'})})}
  if (dependencies.assessmentService) app.get('/api/v1/grades', async (request) => { const claims = await request.jwtVerify<{ sub: string }>(); return { items: await dependencies.assessmentService!.grades(claims.sub) }; });
  if(dependencies.assessmentService){app.post('/api/v1/grades',async(request,reply)=>{if(!await editor(request,reply))return reply;return reply.status(201).send(await dependencies.assessmentService!.create(request.body))});app.get('/api/v1/grades/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.assessmentService!.get((request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});app.put('/api/v1/grades/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.assessmentService!.update((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});app.delete('/api/v1/grades/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return (await dependencies.assessmentService!.remove((request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})})}
  if(dependencies.quizService) app.get('/api/v1/admin/quizzes',async(request,reply)=>{if(!await editor(request,reply))return reply;return {items:await dependencies.quizService!.listAll()}});
  if(dependencies.quizService){app.get('/api/v1/quizzes',async(request)=>{const actor=await identity(request);return {items:await dependencies.quizService!.list(actor.sub)}});app.post('/api/v1/quizzes',async(request,reply)=>{if(!await editor(request,reply))return reply;return reply.status(201).send(await dependencies.quizService!.create(request.body))});app.get('/api/v1/quizzes/:id',async(request,reply)=>{const actor=await identity(request);return await dependencies.quizService!.getForAccount((request.params as {id:string}).id,actor.sub,actor.roles)??reply.status(404).send({code:'NOT_FOUND'})});app.put('/api/v1/quizzes/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.quizService!.update((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});app.delete('/api/v1/quizzes/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return (await dependencies.quizService!.remove((request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});app.post('/api/v1/quizzes/:id/attempt',async(request,reply)=>{const actor=await identity(request);return (await dependencies.quizService!.attempt((request.params as {id:string}).id,actor.sub,request.body))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})})}
  if (dependencies.notificationService) {
    app.get('/api/v1/admin/notification-broadcasts',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return {items:await dependencies.notificationService!.history()}});
    app.post('/api/v1/admin/notification-broadcasts',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return reply.status(201).send(await dependencies.notificationService!.broadcast(actor.sub,request.body))});
    app.get('/api/v1/notifications', async (request) => { const claims = await request.jwtVerify<{sub:string}>(); return {items:await dependencies.notificationService!.list(claims.sub)}; });
    app.post('/api/v1/notifications', async (request,reply) => { const claims=await request.jwtVerify<{sub:string;roles:string[]}>(); if(!claims.roles.some(role=>role==='admin'||role==='super_admin')) return reply.status(403).send({code:'FORBIDDEN'}); const body=z.object({accountId:z.string().uuid(),title:z.string(),body:z.string()}).parse(request.body); return reply.status(201).send(await dependencies.notificationService!.create(body.accountId,body)); });
    app.patch('/api/v1/notifications/:id/read', async (request,reply) => {const claims=await request.jwtVerify<{sub:string}>();const {id}=request.params as {id:string};return (await dependencies.notificationService!.markRead(claims.sub,id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'});});
    app.delete('/api/v1/notifications/:id', async (request,reply) => {const claims=await request.jwtVerify<{sub:string}>();const {id}=request.params as {id:string};return (await dependencies.notificationService!.remove(claims.sub,id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'});});
  }
  if(dependencies.feedbackService){
    app.get('/api/v1/me/feedback',async(request)=>{const actor=await identity(request);return {items:await dependencies.feedbackService!.list(actor.sub)}});
    app.post('/api/v1/feedback',async(request,reply)=>{const actor=await identity(request);return reply.status(201).send(await dependencies.feedbackService!.create(actor.sub,request.body))});
    app.get('/api/v1/admin/feedback',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return {items:await dependencies.feedbackService!.list()}});
    app.get('/api/v1/admin/feedback/:id',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return await dependencies.feedbackService!.get((request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});
    app.patch('/api/v1/admin/feedback/:id',async(request,reply)=>{const actor=await identity(request);if(!actor.roles.some(role=>role==='admin'||role==='super_admin'))return reply.status(403).send({code:'FORBIDDEN'});return await dependencies.feedbackService!.update((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
  }
  if(dependencies.preferenceService){
    app.get('/api/v1/me/preferences',async(request)=>{const actor=await identity(request);return dependencies.preferenceService!.get(actor.sub)});
    app.put('/api/v1/me/preferences',async(request)=>{const actor=await identity(request);return dependencies.preferenceService!.save(actor.sub,request.body)});
  }
  if(dependencies.sectionService){
    app.get('/api/v1/me/courses/:courseId/sections',async(request)=>{const actor=await identity(request);const {courseId}=request.params as {courseId:string};return {items:await dependencies.sectionService!.listForCourse(courseId,actor.sub)}});
    app.post('/api/v1/me/sections/:id/enroll',async(request,reply)=>{const actor=await identity(request);return (await dependencies.sectionService!.enroll((request.params as {id:string}).id,actor.sub))?reply.status(204).send():reply.status(409).send({code:'SECTION_UNAVAILABLE'})});
    app.delete('/api/v1/me/sections/:id/enroll',async(request,reply)=>{const actor=await identity(request);return (await dependencies.sectionService!.unenroll((request.params as {id:string}).id,actor.sub))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.get('/api/v1/admin/sections',async(request,reply)=>{if(!await editor(request,reply))return reply;return {items:await dependencies.sectionService!.list()}});
    app.post('/api/v1/admin/sections',async(request,reply)=>{if(!await editor(request,reply))return reply;return reply.status(201).send(await dependencies.sectionService!.create(request.body))});
    app.get('/api/v1/admin/sections/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.sectionService!.get((request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});
    app.put('/api/v1/admin/sections/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.sectionService!.update((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.patch('/api/v1/admin/sections/:id/lecturer',async(request,reply)=>{if(!await editor(request,reply))return reply;return await dependencies.sectionService!.assign((request.params as {id:string}).id,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/admin/sections/:id',async(request,reply)=>{if(!await editor(request,reply))return reply;return (await dependencies.sectionService!.remove((request.params as {id:string}).id))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  }
  if(dependencies.scheduleService)app.get('/api/v1/admin/course-sessions',async(request,reply)=>{if(!await editor(request,reply))return reply;return {items:await dependencies.scheduleService!.listAllCourseSessions(request.query)}});
  if (dependencies.settingsService) {
    const admin=async(request:FastifyRequest,reply:import('fastify').FastifyReply)=>{const claims=await request.jwtVerify<{sub:string;roles:string[]}>();if(!claims.roles.some(role=>role==='admin'||role==='super_admin')){reply.status(403).send({code:'FORBIDDEN'});return undefined}return claims.sub};
    app.get('/api/v1/admin/settings',async(request,reply)=>{if(!await admin(request,reply))return reply;return {items:await dependencies.settingsService!.list()}});
    app.get('/api/v1/admin/settings/:key',async(request,reply)=>{if(!await admin(request,reply))return reply;const {key}=request.params as {key:string};return await dependencies.settingsService!.get(key)??reply.status(404).send({code:'NOT_FOUND'})});
    app.put('/api/v1/admin/settings/:key',async(request,reply)=>{const actorId=await admin(request,reply);if(!actorId)return reply;const {key}=request.params as {key:string};const {value}=z.object({value:z.unknown()}).parse(request.body);return dependencies.settingsService!.save(key,value,actorId)});
    app.delete('/api/v1/admin/settings/:key',async(request,reply)=>{const actorId=await admin(request,reply);if(!actorId)return reply;const {key}=request.params as {key:string};return (await dependencies.settingsService!.remove(key,actorId))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
    app.get('/api/v1/admin/audit',async(request,reply)=>{if(!await admin(request,reply))return reply;return {items:await dependencies.settingsService!.audit()}});
  }
  if(dependencies.userService){
    const guard=async(request:FastifyRequest,reply:import('fastify').FastifyReply)=>{const claims=await request.jwtVerify<{sub:string;roles:string[]}>();if(!claims.roles.some(r=>r==='admin'||r==='super_admin')){reply.status(403).send({code:'FORBIDDEN'});return undefined}return claims};
    app.get('/api/v1/admin/users',async(request,reply)=>{if(!await guard(request,reply))return reply;return {items:await dependencies.userService!.list()}});
    app.post('/api/v1/admin/users',async(request,reply)=>{const actor=await guard(request,reply);if(!actor)return reply;return reply.status(201).send(await dependencies.userService!.create(request.body,actor.sub,actor.roles))});
    app.get('/api/v1/admin/users/:id',async(request,reply)=>{if(!await guard(request,reply))return reply;return await dependencies.userService!.get((request.params as {id:string}).id)??reply.status(404).send({code:'NOT_FOUND'})});
    app.put('/api/v1/admin/users/:id',async(request,reply)=>{const actor=await guard(request,reply);if(!actor)return reply;return await dependencies.userService!.update((request.params as {id:string}).id,request.body,actor.sub,actor.roles)??reply.status(404).send({code:'NOT_FOUND'})});
    app.delete('/api/v1/admin/users/:id',async(request,reply)=>{const actor=await guard(request,reply);if(!actor)return reply;return (await dependencies.userService!.remove((request.params as {id:string}).id,actor.sub,actor.roles))?reply.status(204).send():reply.status(404).send({code:'NOT_FOUND'})});
  }
  if(dependencies.collaborationService){
    app.get('/api/v1/groups/:id/posts',async(request)=>{const actor=await request.jwtVerify<{sub:string}>();return {items:await dependencies.collaborationService!.list((request.params as {id:string}).id,actor.sub)}});
    app.post('/api/v1/groups/:id/posts',async(request,reply)=>{const actor=await request.jwtVerify<{sub:string}>();return reply.status(201).send(await dependencies.collaborationService!.create((request.params as {id:string}).id,actor.sub,request.body))});
    app.patch('/api/v1/groups/:id/posts/:postId/status',async(request,reply)=>{const actor=await identity(request);const {id,postId}=request.params as {id:string;postId:string};return await dependencies.collaborationService!.updateTaskStatus(id,postId,actor.sub,request.body)??reply.status(404).send({code:'NOT_FOUND'})});
  }

  return app;
}
