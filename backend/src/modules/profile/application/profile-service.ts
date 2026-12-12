import { z } from 'zod';

export interface ProfileRecord {
  accountId: string;
  displayName: string;
  studentCode?: string;
  phone?: string;
  dateOfBirth?: string;
  faculty?: string;
  cohort?: string;
  avatarKey?: string;
  timezone: string;
  locale: string;
}

export interface ProfileRepository {
  findByAccountId(accountId: string): Promise<ProfileRecord | undefined>;
  upsert(profile: ProfileRecord): Promise<ProfileRecord>;
  remove(accountId:string):Promise<boolean>;
}

const profileSchema = z.object({
  displayName: z.string().trim().min(1).max(100),
  studentCode: z.string().trim().max(50).optional(),
  phone: z.string().trim().max(32).optional(),
  dateOfBirth: z.string().trim().max(32).optional(),
  faculty: z.string().trim().max(100).optional(),
  cohort: z.string().trim().max(32).optional(),
  avatarKey: z.string().trim().max(512).optional(),
  timezone: z.string().trim().min(1).max(64).default('Asia/Ho_Chi_Minh'),
  locale: z.string().trim().min(2).max(16).default('vi'),
});

export class ProfileService {
  constructor(private readonly profiles: ProfileRepository) {}

  get(accountId: string) { return this.profiles.findByAccountId(accountId); }

  async save(accountId: string, input: unknown): Promise<ProfileRecord> {
    const payload = profileSchema.parse(input);
    return this.profiles.upsert({ accountId, ...payload });
  }
  remove(accountId:string){return this.profiles.remove(accountId)}
}
