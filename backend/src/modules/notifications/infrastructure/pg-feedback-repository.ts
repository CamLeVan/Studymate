import type {Pool} from 'pg';
import type {Feedback,FeedbackRepository} from '../application/feedback-service.js';
type Row={id:string;account_id:string;kind:Feedback['kind'];title:string;body:string;status:Feedback['status'];response:string|null;created_at:Date;updated_at:Date};
const map=(row:Row):Feedback=>({id:row.id,accountId:row.account_id,kind:row.kind,title:row.title,body:row.body,status:row.status,response:row.response,createdAt:row.created_at,updatedAt:row.updated_at});
const columns='id,account_id,kind,title,body,status,response,created_at,updated_at';
export class PgFeedbackRepository implements FeedbackRepository {
  constructor(private readonly pool:Pool){}
  async create(value:Feedback){const result=await this.pool.query<Row>(`INSERT INTO feedback(id,account_id,kind,title,body,status,response,created_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING ${columns}`,[value.id,value.accountId,value.kind,value.title,value.body,value.status,value.response,value.createdAt,value.updatedAt]);return map(result.rows[0])}
  async list(accountId?:string){const result=await this.pool.query<Row>(`SELECT ${columns} FROM feedback ${accountId?'WHERE account_id=$1':''} ORDER BY created_at DESC`,accountId?[accountId]:[]);return result.rows.map(map)}
  async get(id:string){const result=await this.pool.query<Row>(`SELECT ${columns} FROM feedback WHERE id=$1`,[id]);return result.rows[0]?map(result.rows[0]):undefined}
  async update(id:string,status:Feedback['status'],response:string|null){const result=await this.pool.query<Row>(`UPDATE feedback SET status=$2,response=$3,updated_at=NOW() WHERE id=$1 RETURNING ${columns}`,[id,status,response]);return result.rows[0]?map(result.rows[0]):undefined}
}
