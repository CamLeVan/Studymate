import { randomUUID } from 'node:crypto';import { z } from 'zod';

export interface CourseRecord { id: string; code: string; title: string; description: string; credits: number; term?: string; status: 'active' | 'archived'; }
export interface CourseRepository { listActiveForAccount(accountId: string): Promise<CourseRecord[]>;listAll():Promise<CourseRecord[]>;get(id:string):Promise<CourseRecord|undefined>;create(course:CourseRecord):Promise<CourseRecord>;update(id:string,data:Omit<CourseRecord,'id'>):Promise<CourseRecord|undefined>;remove(id:string):Promise<boolean>;enroll(id:string,accountId:string):Promise<void>;unenroll(id:string,accountId:string):Promise<boolean> }
const querySchema = z.object({ query: z.string().trim().max(100).optional() });
const courseSchema=z.object({code:z.string().trim().min(2).max(30),title:z.string().trim().min(1).max(200),description:z.string().max(10000).default(''),credits:z.number().int().min(1).max(30),term:z.string().trim().max(50).default('HK1 26-27'),status:z.enum(['active','archived']).default('active')});

export class CourseService {
  constructor(private readonly courses: CourseRepository) {}
  listAll(){return this.courses.listAll()}
  get(id:string){return this.courses.get(z.string().uuid().parse(id))}
  create(input:unknown){return this.courses.create({id:randomUUID(),...courseSchema.parse(input)})}
  update(id:string,input:unknown){return this.courses.update(z.string().uuid().parse(id),courseSchema.parse(input))}
  remove(id:string){return this.courses.remove(z.string().uuid().parse(id))}
  enroll(id:string,accountId:string){return this.courses.enroll(z.string().uuid().parse(id),z.string().uuid().parse(accountId))}
  unenroll(id:string,accountId:string){return this.courses.unenroll(z.string().uuid().parse(id),z.string().uuid().parse(accountId))}
  async listForAccount(accountId: string, input: unknown): Promise<CourseRecord[]> {
    const { query } = querySchema.parse(input);
    const courses = await this.courses.listActiveForAccount(accountId);
    if (!query) return courses;
    const needle = query.toLocaleLowerCase();
    return courses.filter((course) => `${course.code} ${course.title}`.toLocaleLowerCase().includes(needle));
  }
}
