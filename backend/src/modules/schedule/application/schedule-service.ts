import { randomUUID } from 'node:crypto';import { z } from 'zod';

export interface ScheduleItem { id: string; source: 'course' | 'personal'; title: string; startsAt: Date; endsAt: Date; courseId?: string; location?: string; allDay: boolean; }
export interface ScheduleRepository { listForAccount(accountId: string, from: Date, to: Date): Promise<ScheduleItem[]>;listAllCourseSessions?(from:Date,to:Date):Promise<ScheduleItem[]>;createPersonal(accountId:string,item:ScheduleItem):Promise<ScheduleItem>;updatePersonal(accountId:string,id:string,item:Pick<ScheduleItem,'title'|'startsAt'|'endsAt'|'allDay'|'location'>):Promise<ScheduleItem|undefined>;removePersonal(accountId:string,id:string):Promise<boolean>;createCourseSession(item:ScheduleItem):Promise<ScheduleItem>;updateCourseSession(id:string,item:Pick<ScheduleItem,'title'|'startsAt'|'endsAt'|'location'>):Promise<ScheduleItem|undefined>;removeCourseSession(id:string):Promise<boolean> }
const rangeSchema = z.object({ from: z.coerce.date(), to: z.coerce.date() }).refine(({ from, to }) => to > from, { message: 'to must be after from', path: ['to'] });
const eventBase=z.object({title:z.string().trim().min(1).max(200),startsAt:z.coerce.date(),endsAt:z.coerce.date(),allDay:z.boolean().default(false),location:z.string().trim().max(200).optional()});
const event=eventBase.refine(x=>x.endsAt>x.startsAt);
const session=eventBase.extend({courseId:z.string().uuid(),location:z.string().max(200).optional()}).refine(x=>x.endsAt>x.startsAt);
const sessionEdit=eventBase.extend({location:z.string().max(200).optional()}).refine(x=>x.endsAt>x.startsAt);

export class ScheduleService {
  constructor(private readonly schedules: ScheduleRepository) {}
  async list(accountId: string, input: unknown): Promise<ScheduleItem[]> {
    const { from, to } = rangeSchema.parse(input);
    return this.schedules.listForAccount(accountId, from, to);
  }
  listAllCourseSessions(input:unknown){const {from,to}=rangeSchema.parse(input);if(!this.schedules.listAllCourseSessions)throw new Error('SCHEDULE_LIST_UNAVAILABLE');return this.schedules.listAllCourseSessions(from,to)}
  createPersonal(accountId:string,input:unknown){const value=event.parse(input);return this.schedules.createPersonal(accountId,{id:randomUUID(),source:'personal',...value})}
  updatePersonal(accountId:string,id:string,input:unknown){return this.schedules.updatePersonal(accountId,z.string().uuid().parse(id),event.parse(input))}
  removePersonal(accountId:string,id:string){return this.schedules.removePersonal(accountId,z.string().uuid().parse(id))}
  createCourseSession(input:unknown){const value=session.parse(input);return this.schedules.createCourseSession({id:randomUUID(),source:'course',...value})}
  updateCourseSession(id:string,input:unknown){const value=sessionEdit.parse(input);return this.schedules.updateCourseSession(z.string().uuid().parse(id),value)}
  removeCourseSession(id:string){return this.schedules.removeCourseSession(z.string().uuid().parse(id))}
}
