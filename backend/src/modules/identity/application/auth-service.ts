import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { hashPassword, verifyPassword } from '../domain/password.js';
import type { Role } from '../domain/roles.js';
import { buildTotpUri, generateTotpSecret, verifyTotpCode } from '../domain/totp.js';
import type { MailSender } from '../../../shared/mail/smtp-client.js';

export interface AccountRecord {
  id: string;
  email: string;
  passwordHash: string;
  status: 'active' | 'locked' | 'pending_verification';
  roles: Role[];
  totpSecret?: string;
  totpEnabled?: boolean;
}

export interface AccountRepository {
  findByEmail(email: string): Promise<AccountRecord | undefined>;
  findById(id: string): Promise<AccountRecord | undefined>;
  create(account: AccountRecord): Promise<void>;
  activate(id:string):Promise<void>;
  updatePassword(id:string,hash:string):Promise<void>;
  remove(id:string):Promise<boolean>;
  setTotp?(id: string, secret: string | null, enabled: boolean): Promise<void>;
}
export interface CodeRepository {create(accountId:string,purpose:'verify_email'|'reset_password',hash:string,expiresAt:Date):Promise<void>;consume(hash:string,purpose:'verify_email'|'reset_password'):Promise<string|undefined>}

export interface SessionRecord {
  id: string;
  accountId: string;
  refreshTokenHash: string;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt?: Date;
}

export interface SessionRepository {
  create(session: SessionRecord): Promise<void>;
  findActiveByTokenHash(tokenHash: string, now: Date): Promise<SessionRecord | undefined>;
  revoke(sessionId: string, revokedAt: Date): Promise<void>;
  listActiveByAccount?(accountId: string, now: Date): Promise<Array<{ id: string; createdAt: Date; expiresAt: Date }>>;
  revokeOwned?(accountId: string, sessionId: string, revokedAt: Date): Promise<boolean>;
}

export interface RefreshSession {
  refreshToken: string;
  account: AccountRecord;
}

const registrationSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(128),
  displayName: z.string().trim().min(1).max(100).optional(),
});

export class AuthenticationError extends Error {}
export class RegistrationConflictError extends Error {}

const refreshTokenLifetimeMs = 30 * 24 * 60 * 60 * 1000;
const hashRefreshToken = (token: string) => createHash('sha256').update(token).digest('base64url');

export class AuthService {
  constructor(
    private readonly accounts: AccountRepository,
    private readonly sessions?: SessionRepository,
    private readonly codes?: CodeRepository,
    private readonly extras?: { mail?: MailSender; saveProfile?: (accountId: string, displayName: string) => Promise<void> },
  ) {}

  private codeHash(code:string){return createHash('sha256').update(code).digest('base64url')}
  private async issueCode(accountId:string,purpose:'verify_email'|'reset_password'){if(!this.codes)throw Error('Code repository is not configured');const code=randomBytes(32).toString('base64url');await this.codes.create(accountId,purpose,this.codeHash(code),new Date(Date.now()+15*60_000));return code}

  async register(input: unknown): Promise<Pick<AccountRecord, 'id' | 'email' | 'roles'> & {verificationCode?:string}> {
    const payload = registrationSchema.parse(input);
    const email = payload.email.toLowerCase();
    if (await this.accounts.findByEmail(email)) throw new RegistrationConflictError('Email is already registered');
    const account: AccountRecord = {
      id: randomUUID(), email, passwordHash: await hashPassword(payload.password),
      status: 'pending_verification', roles: ['student'],
    };
    await this.accounts.create(account);
    if (payload.displayName && this.extras?.saveProfile) {
      await this.extras.saveProfile(account.id, payload.displayName);
    }
    const verificationCode=this.codes?await this.issueCode(account.id,'verify_email'):undefined;
    if (verificationCode && this.extras?.mail) {
      await this.extras.mail.send({
        to: email,
        subject: '[StudyMate] Xác minh email đăng ký',
        text: `Mã xác minh tài khoản StudyMate của bạn (hết hạn sau 15 phút):\n${verificationCode}`,
      });
    }
    return { id: account.id, email: account.email, roles: account.roles,verificationCode };
  }
  async resendVerification(emailInput: string): Promise<string | undefined> {
    const account = await this.accounts.findByEmail(z.email().parse(emailInput).toLowerCase());
    if (!account || account.status !== 'pending_verification' || !this.codes) return undefined;
    const code = await this.issueCode(account.id, 'verify_email');
    if (this.extras?.mail) {
      await this.extras.mail.send({
        to: account.email,
        subject: '[StudyMate] Gửi lại mã xác minh email',
        text: `Mã xác minh mới của bạn (hết hạn sau 15 phút):\n${code}`,
      });
    }
    return code;
  }
  async verifyEmail(code:string){const id=await this.codes?.consume(this.codeHash(z.string().min(32).parse(code)),'verify_email');if(!id)throw new AuthenticationError('Invalid code');await this.accounts.activate(id)}
  async requestPasswordReset(email:string){const account=await this.accounts.findByEmail(z.email().parse(email).toLowerCase());if(!account)return undefined;const code=await this.issueCode(account.id,'reset_password');if(this.extras?.mail){await this.extras.mail.send({to:account.email,subject:'[StudyMate] Khôi phục mật khẩu',text:`Mã khôi phục mật khẩu StudyMate (hết hạn sau 15 phút):\n${code}`})}return code}
  async resetPassword(code:string,password:string){const id=await this.codes?.consume(this.codeHash(z.string().min(32).parse(code)),'reset_password');if(!id)throw new AuthenticationError('Invalid code');await this.accounts.updatePassword(id,await hashPassword(z.string().min(12).max(128).parse(password)))}
  async changePassword(id:string,current:string,next:string){const account=await this.accounts.findById(id);if(!account||!await verifyPassword(current,account.passwordHash))throw new AuthenticationError('Invalid credentials');await this.accounts.updatePassword(id,await hashPassword(z.string().min(12).max(128).parse(next)))}
  remove(id:string){return this.accounts.remove(id)}

  async getTotpStatus(id: string): Promise<{ enabled: boolean }> {
    const account = await this.accounts.findById(id);
    return { enabled: Boolean(account?.totpEnabled) };
  }
  async setupTotp(id: string): Promise<{ secret: string; otpauthUrl: string }> {
    const account = await this.accounts.findById(id);
    if (!account || !this.accounts.setTotp) throw new AuthenticationError('Account not found');
    const secret = generateTotpSecret();
    await this.accounts.setTotp(id, secret, false);
    return { secret, otpauthUrl: buildTotpUri(account.email, secret) };
  }
  async enableTotp(id: string, code: string): Promise<boolean> {
    const account = await this.accounts.findById(id);
    if (!account?.totpSecret || !this.accounts.setTotp) return false;
    if (!verifyTotpCode(account.totpSecret, code)) return false;
    await this.accounts.setTotp(id, account.totpSecret, true);
    return true;
  }
  async verifyTotp(id: string, code: string): Promise<boolean> {
    const account = await this.accounts.findById(id);
    if (!account?.totpEnabled || !account.totpSecret) return false;
    return verifyTotpCode(account.totpSecret, code);
  }
  async disableTotp(id: string): Promise<void> {
    if (this.accounts.setTotp) await this.accounts.setTotp(id, null, false);
  }
  async listSessions(accountId: string) {
    if (!this.sessions?.listActiveByAccount) return [];
    return this.sessions.listActiveByAccount(accountId, new Date());
  }
  async revokeSessionById(accountId: string, sessionId: string) {
    if (!this.sessions?.revokeOwned) return false;
    return this.sessions.revokeOwned(accountId, z.string().uuid().parse(sessionId), new Date());
  }

  async authenticate(emailInput: string, password: string): Promise<AccountRecord> {
    const account = await this.accounts.findByEmail(emailInput.trim().toLowerCase());
    if (!account || account.status !== 'active' || !(await verifyPassword(password, account.passwordHash))) {
      throw new AuthenticationError('Invalid credentials');
    }
    return account;
  }

  async createRefreshSession(account: AccountRecord, now = new Date()): Promise<RefreshSession> {
    if (!this.sessions) throw new Error('Session repository is not configured');
    const refreshToken = randomBytes(48).toString('base64url');
    await this.sessions.create({
      id: randomUUID(), accountId: account.id, refreshTokenHash: hashRefreshToken(refreshToken),
      expiresAt: new Date(now.getTime() + refreshTokenLifetimeMs),
    });
    return { refreshToken, account };
  }

  async rotateRefreshSession(refreshToken: string, now = new Date()): Promise<RefreshSession> {
    if (!this.sessions || !refreshToken) throw new AuthenticationError('Invalid refresh token');
    const current = await this.sessions.findActiveByTokenHash(hashRefreshToken(refreshToken), now);
    if (!current) throw new AuthenticationError('Invalid refresh token');
    await this.sessions.revoke(current.id, now);
    const account = await this.accounts.findById(current.accountId);
    if (!account || account.status !== 'active') throw new AuthenticationError('Invalid refresh token');
    return this.createRefreshSession(account, now);
  }

  async revokeRefreshSession(refreshToken: string, now = new Date()): Promise<void> {
    if (!this.sessions || !refreshToken) return;
    const current = await this.sessions.findActiveByTokenHash(hashRefreshToken(refreshToken), now);
    if (current) await this.sessions.revoke(current.id, now);
  }
}
