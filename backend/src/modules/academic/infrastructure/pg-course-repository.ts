import type { Pool } from 'pg';
import type { CourseRecord, CourseRepository } from '../application/course-service.js';

export class PgCourseRepository implements CourseRepository {
  constructor(private readonly pool: Pool) {}
  async listAll(){return (await this.pool.query<CourseRecord>('SELECT id,code,title,description,credits,term,status FROM courses ORDER BY code')).rows}
  async get(id:string){return (await this.pool.query<CourseRecord>('SELECT id,code,title,description,credits,term,status FROM courses WHERE id=$1',[id])).rows[0]}
  async create(c:CourseRecord){return (await this.pool.query<CourseRecord>('INSERT INTO courses(id,code,title,description,credits,term,status,created_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,NOW(),NOW()) RETURNING id,code,title,description,credits,term,status',[c.id,c.code,c.title,c.description,c.credits,c.term??'HK1 26-27',c.status])).rows[0]}
  async update(id:string,c:Omit<CourseRecord,'id'>){return (await this.pool.query<CourseRecord>('UPDATE courses SET code=$2,title=$3,description=$4,credits=$5,term=$6,status=$7,updated_at=NOW() WHERE id=$1 RETURNING id,code,title,description,credits,term,status',[id,c.code,c.title,c.description,c.credits,c.term??'HK1 26-27',c.status])).rows[0]}
  async remove(id:string){return Boolean((await this.pool.query('DELETE FROM courses WHERE id=$1',[id])).rowCount)}
  async enroll(id:string,accountId:string){await this.pool.query('INSERT INTO course_enrollments(course_id,account_id,enrolled_at) VALUES($1,$2,NOW()) ON CONFLICT DO NOTHING',[id,accountId])}
  async unenroll(id:string,accountId:string){return Boolean((await this.pool.query('DELETE FROM course_enrollments WHERE course_id=$1 AND account_id=$2',[id,accountId])).rowCount)}
  async listActiveForAccount(accountId: string): Promise<CourseRecord[]> {
    const result = await this.pool.query<CourseRecord>(
      `SELECT c.id, c.code, c.title, c.description, c.credits, c.term, c.status
       FROM courses c JOIN course_enrollments e ON e.course_id = c.id
       WHERE e.account_id = $1 AND c.status = 'active' ORDER BY c.code`, [accountId],
    );
    return result.rows;
  }
}
