import type { Pool } from 'pg';
import type { GroupInvitation, GroupMember, GroupRepository, StudyGroup } from '../application/group-service.js';

type GroupRow = { id: string; name: string; description: string; invite_code: string; member_count: string; member_role: 'owner' | 'member' };
export class PgGroupRepository implements GroupRepository {
  constructor(private readonly pool: Pool) {}
  async create(ownerId:string,g:StudyGroup){const client=await this.pool.connect();try{await client.query('BEGIN');await client.query('INSERT INTO study_groups(id,name,description,invite_code,owner_account_id,created_at,updated_at) VALUES($1,$2,$3,$4,$5,NOW(),NOW())',[g.id,g.name,g.description,g.inviteCode,ownerId]);await client.query("INSERT INTO study_group_members(group_id,account_id,member_role,joined_at) VALUES($1,$2,'owner',NOW())",[g.id,ownerId]);await client.query('COMMIT');return g}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}}
  async get(id:string,accountId:string){return (await this.listForAccount(accountId)).find(g=>g.id===id)}
  async update(id:string,ownerId:string,name:string,description:string){const result=await this.pool.query('UPDATE study_groups SET name=$3,description=$4,updated_at=NOW() WHERE id=$1 AND owner_account_id=$2 RETURNING id',[id,ownerId,name,description]);return result.rowCount?this.get(id,ownerId):undefined}
  async remove(id:string,ownerId:string){return Boolean((await this.pool.query('DELETE FROM study_groups WHERE id=$1 AND owner_account_id=$2',[id,ownerId])).rowCount)}
  async leave(id:string,accountId:string){return Boolean((await this.pool.query("DELETE FROM study_group_members WHERE group_id=$1 AND account_id=$2 AND member_role='member'",[id,accountId])).rowCount)}
  async listForAccount(accountId: string): Promise<StudyGroup[]> {
    const result = await this.pool.query<GroupRow>(
      `SELECT g.id, g.name, g.description, g.invite_code, membership.member_role, COUNT(all_members.account_id) AS member_count
       FROM study_group_members membership JOIN study_groups g ON g.id = membership.group_id
       LEFT JOIN study_group_members all_members ON all_members.group_id = g.id
       WHERE membership.account_id = $1 GROUP BY g.id, membership.member_role ORDER BY g.name`, [accountId]);
    return result.rows.map((row) => ({ id: row.id, name: row.name, description: row.description, inviteCode: row.invite_code, memberCount: Number(row.member_count), role: row.member_role }));
  }
  async listAll():Promise<StudyGroup[]>{const rows=await this.pool.query<{id:string;name:string;description:string;invite_code:string;member_count:string}>('SELECT g.id,g.name,g.description,g.invite_code,COUNT(m.account_id) AS member_count FROM study_groups g LEFT JOIN study_group_members m ON m.group_id=g.id GROUP BY g.id ORDER BY g.name');return rows.rows.map(row=>({id:row.id,name:row.name,description:row.description,inviteCode:row.invite_code,memberCount:Number(row.member_count),role:'owner'}))}
  async removeAny(id:string){return Boolean((await this.pool.query('DELETE FROM study_groups WHERE id=$1',[id])).rowCount)}
  async findByInviteCode(code: string) { const result = await this.pool.query<{ id: string }>('SELECT id FROM study_groups WHERE invite_code = $1', [code]); return result.rows[0]; }
  async isMember(groupId: string, accountId: string) { return (await this.pool.query('SELECT 1 FROM study_group_members WHERE group_id = $1 AND account_id = $2', [groupId, accountId])).rowCount !== 0; }
  async listMembers(id:string):Promise<GroupMember[]>{const rows=await this.pool.query<{account_id:string;display_name:string;member_role:'owner'|'member';joined_at:Date}>('SELECT m.account_id,COALESCE(p.display_name,a.email) AS display_name,m.member_role,m.joined_at FROM study_group_members m JOIN accounts a ON a.id=m.account_id LEFT JOIN profiles p ON p.account_id=m.account_id WHERE m.group_id=$1 ORDER BY m.joined_at,m.account_id',[id]);return rows.rows.map(row=>({accountId:row.account_id,displayName:row.display_name,role:row.member_role,joinedAt:row.joined_at}))}
  async addMember(groupId: string, accountId: string) { await this.pool.query("INSERT INTO study_group_members (group_id, account_id, member_role, joined_at) VALUES ($1, $2, 'member', NOW())", [groupId, accountId]); }
  async createInvitation(invitation:GroupInvitation){await this.pool.query('INSERT INTO group_invitations(id,group_id,invited_by,email,status,created_at) VALUES($1,$2,$3,$4,$5,$6)',[invitation.id,invitation.groupId,invitation.invitedBy,invitation.email,invitation.status,invitation.createdAt]);return invitation}
  async listInvitations(id:string){const rows=await this.pool.query<{id:string;group_id:string;invited_by:string;email:string;status:'queued_mock';created_at:Date}>('SELECT id,group_id,invited_by,email,status,created_at FROM group_invitations WHERE group_id=$1 ORDER BY created_at DESC',[id]);return rows.rows.map(row=>({id:row.id,groupId:row.group_id,invitedBy:row.invited_by,email:row.email,status:row.status,createdAt:row.created_at}))}
}
