import type {Pool} from 'pg';
import type {ClassSection,SectionOffer,SectionRepository} from '../application/section-service.js';

type Row={id:string;course_id:string;code:string;capacity:number;status:ClassSection['status'];lecturer_id:string|null};
const map=(r:Row):ClassSection=>({id:r.id,courseId:r.course_id,code:r.code,capacity:r.capacity,status:r.status,lecturerId:r.lecturer_id});

export class PgSectionRepository implements SectionRepository {
  constructor(private readonly pool:Pool){}
  async list(){return (await this.pool.query<Row>('SELECT id,course_id,code,capacity,status,lecturer_id FROM class_sections ORDER BY code')).rows.map(map)}
  async listForCourse(courseId:string,accountId:string):Promise<SectionOffer[]>{
    const rows=await this.pool.query<Row&{enrolled_count:string;is_enrolled:boolean}>(
      `SELECT s.id,s.course_id,s.code,s.capacity,s.status,s.lecturer_id,
        (SELECT COUNT(*) FROM section_enrollments e WHERE e.section_id=s.id)::text AS enrolled_count,
        EXISTS(SELECT 1 FROM section_enrollments e WHERE e.section_id=s.id AND e.account_id=$2) AS is_enrolled
       FROM class_sections s JOIN course_enrollments ce ON ce.course_id=s.course_id AND ce.account_id=$2
       WHERE s.course_id=$1 ORDER BY s.code`,[courseId,accountId]);
    return rows.rows.map(row=>({...map(row),enrolledCount:Number(row.enrolled_count),isEnrolled:row.is_enrolled}));
  }
  async enroll(sectionId:string,accountId:string){
    const client=await this.pool.connect();
    try{
      await client.query('BEGIN');
      const section=await client.query<{course_id:string}>('SELECT course_id FROM class_sections WHERE id=$1',[sectionId]);
      if(!section.rows[0]){await client.query('ROLLBACK');return false}
      const courseId=section.rows[0].course_id;
      await client.query('SELECT id FROM courses WHERE id=$1 FOR UPDATE',[courseId]);
      const locked=await client.query<{capacity:number;status:string}>('SELECT capacity,status FROM class_sections WHERE id=$1 FOR UPDATE',[sectionId]);
      if(!locked.rows[0]){await client.query('ROLLBACK');return false}
      const eligible=await client.query('SELECT 1 FROM course_enrollments WHERE course_id=$1 AND account_id=$2',[courseId,accountId]);
      const existing=await client.query('SELECT 1 FROM section_enrollments se JOIN class_sections s ON s.id=se.section_id WHERE s.course_id=$1 AND se.account_id=$2',[courseId,accountId]);
      if(!eligible.rowCount||locked.rows[0].status!=='open'||existing.rowCount){await client.query('ROLLBACK');return false}
      const count=await client.query<{count:string}>('SELECT COUNT(*)::text AS count FROM section_enrollments WHERE section_id=$1',[sectionId]);
      if(Number(count.rows[0].count)>=locked.rows[0].capacity){await client.query('ROLLBACK');return false}
      await client.query('INSERT INTO section_enrollments(section_id,account_id) VALUES($1,$2)',[sectionId,accountId]);
      await client.query('COMMIT');return true;
    }catch(error){await client.query('ROLLBACK');throw error}finally{client.release()}
  }
  async unenroll(sectionId:string,accountId:string){return Boolean((await this.pool.query('DELETE FROM section_enrollments WHERE section_id=$1 AND account_id=$2',[sectionId,accountId])).rowCount)}
  async get(id:string){const rows=await this.pool.query<Row>('SELECT id,course_id,code,capacity,status,lecturer_id FROM class_sections WHERE id=$1',[id]);return rows.rows[0]?map(rows.rows[0]):undefined}
  async create(x:ClassSection){const rows=await this.pool.query<Row>('INSERT INTO class_sections(id,course_id,code,capacity,status) VALUES($1,$2,$3,$4,$5) RETURNING id,course_id,code,capacity,status,lecturer_id',[x.id,x.courseId,x.code,x.capacity,x.status]);return map(rows.rows[0])}
  async update(id:string,x:{code:string;capacity:number;status:'open'|'closed'}){const rows=await this.pool.query<Row>('UPDATE class_sections SET code=$2,capacity=$3,status=$4 WHERE id=$1 AND $3 >= (SELECT COUNT(*) FROM section_enrollments WHERE section_id=$1) RETURNING id,course_id,code,capacity,status,lecturer_id',[id,x.code,x.capacity,x.status]);return rows.rows[0]?map(rows.rows[0]):undefined}
  async assign(id:string,lecturerId:string){const rows=await this.pool.query<Row>("UPDATE class_sections SET lecturer_id=$2 WHERE id=$1 AND EXISTS(SELECT 1 FROM account_roles WHERE account_id=$2 AND role_code='lecturer') RETURNING id,course_id,code,capacity,status,lecturer_id",[id,lecturerId]);return rows.rows[0]?map(rows.rows[0]):undefined}
  async remove(id:string){return Boolean((await this.pool.query('DELETE FROM class_sections WHERE id=$1',[id])).rowCount)}
}
