import type { Pool } from 'pg';
import type { ScheduleItem, ScheduleRepository } from '../application/schedule-service.js';

type Row = { id: string; source: 'course' | 'personal'; title: string; starts_at: Date; ends_at: Date; course_id: string | null; location: string | null; all_day: boolean };
export class PgScheduleRepository implements ScheduleRepository {
  constructor(private readonly pool: Pool) {}
  async createPersonal(accountId:string,x:ScheduleItem){const r=await this.pool.query<Row>("INSERT INTO personal_events(id,account_id,title,starts_at,ends_at,all_day,location,created_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,NOW(),NOW()) RETURNING id,'personal'::text AS source,title,starts_at,ends_at,NULL AS course_id,location,all_day",[x.id,accountId,x.title,x.startsAt,x.endsAt,x.allDay,x.location??null]);return this.map(r.rows[0])}
  async updatePersonal(accountId:string,id:string,x:Pick<ScheduleItem,'title'|'startsAt'|'endsAt'|'allDay'|'location'>){const r=await this.pool.query<Row>("UPDATE personal_events SET title=$3,starts_at=$4,ends_at=$5,all_day=$6,location=$7,updated_at=NOW() WHERE id=$1 AND account_id=$2 RETURNING id,'personal'::text AS source,title,starts_at,ends_at,NULL AS course_id,location,all_day",[id,accountId,x.title,x.startsAt,x.endsAt,x.allDay,x.location??null]);return r.rows[0]?this.map(r.rows[0]):undefined}
  async removePersonal(accountId:string,id:string){return Boolean((await this.pool.query('DELETE FROM personal_events WHERE id=$1 AND account_id=$2',[id,accountId])).rowCount)}
  async createCourseSession(x:ScheduleItem){const r=await this.pool.query<Row>("INSERT INTO course_sessions(id,course_id,title,starts_at,ends_at,location,created_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,NOW(),NOW()) RETURNING id,'course'::text AS source,title,starts_at,ends_at,course_id,location,FALSE AS all_day",[x.id,x.courseId,x.title,x.startsAt,x.endsAt,x.location??null]);return this.map(r.rows[0])}
  async updateCourseSession(id:string,x:Pick<ScheduleItem,'title'|'startsAt'|'endsAt'|'location'>){const r=await this.pool.query<Row>("UPDATE course_sessions SET title=$2,starts_at=$3,ends_at=$4,location=$5,updated_at=NOW() WHERE id=$1 RETURNING id,'course'::text AS source,title,starts_at,ends_at,course_id,location,FALSE AS all_day",[id,x.title,x.startsAt,x.endsAt,x.location??null]);return r.rows[0]?this.map(r.rows[0]):undefined}
  async removeCourseSession(id:string){return Boolean((await this.pool.query('DELETE FROM course_sessions WHERE id=$1',[id])).rowCount)}
  async listAllCourseSessions(from:Date,to:Date){const rows=await this.pool.query<Row>("SELECT id,'course'::text AS source,title,starts_at,ends_at,course_id,location,FALSE AS all_day FROM course_sessions WHERE starts_at<$2 AND ends_at>$1 ORDER BY starts_at",[from,to]);return rows.rows.map(row=>this.map(row))}
  private map(row:Row):ScheduleItem{return {id:row.id,source:row.source,title:row.title,startsAt:row.starts_at,endsAt:row.ends_at,courseId:row.course_id??undefined,location:row.location??undefined,allDay:row.all_day}}
  async listForAccount(accountId: string, from: Date, to: Date): Promise<ScheduleItem[]> {
    const result = await this.pool.query<Row>(
      `SELECT s.id, 'course'::text AS source, s.title, s.starts_at, s.ends_at, s.course_id, s.location, FALSE AS all_day
       FROM course_sessions s JOIN course_enrollments e ON e.course_id = s.course_id
       WHERE e.account_id = $1 AND s.starts_at < $3 AND s.ends_at > $2
       UNION ALL
       SELECT e.id, 'personal'::text, e.title, e.starts_at, e.ends_at, NULL, e.location, e.all_day
       FROM personal_events e WHERE e.account_id = $1 AND e.starts_at < $3 AND e.ends_at > $2
       ORDER BY starts_at`, [accountId, from, to],
    );
    return result.rows.map(row=>this.map(row));
  }
}
