import { api } from '../src/services/api';

const mockSecure = new Map<string,string>();
jest.mock('expo-secure-store',()=>({
  setItemAsync:jest.fn(async(key:string,value:string)=>{mockSecure.set(key,value)}),
  getItemAsync:jest.fn(async(key:string)=>mockSecure.get(key)??null),
  deleteItemAsync:jest.fn(async(key:string)=>{mockSecure.delete(key)}),
}));

const session = {accessToken:'access-1',refreshToken:'refresh-1',tokenType:'Bearer',expiresIn:900,account:{id:'account-1',email:'student@example.test',roles:['student']}};

describe('Expo API session and schedule client',()=>{
  afterEach(()=>{jest.restoreAllMocks();mockSecure.clear()});

  it('persists login and sends bearer token to the schedule endpoint',async()=>{
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValueOnce({ok:true,status:200,json:async()=>session} as Response).mockResolvedValueOnce({ok:true,status:200,json:async()=>({items:[]})} as Response);
    await api.auth.login('student@example.test','password');
    await api.schedule.list('2026-12-01T00:00:00.000Z','2026-12-08T00:00:00.000Z');
    expect(mockSecure.get('studymate.refresh-token')).toBe('refresh-1');
    expect(fetchMock.mock.calls[1][1]?.headers).toMatchObject({Authorization:'Bearer access-1'});
    expect(fetchMock.mock.calls[1][0]).toContain('/me/schedule?from=');
  });

  it('does not retry invalid credentials with an old refresh token',async()=>{
    mockSecure.set('studymate.refresh-token','old');
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue({ok:false,status:401,text:async()=> 'invalid'} as Response);
    await expect(api.auth.login('wrong@example.test','wrong')).rejects.toMatchObject({status:401});
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('removes local credentials even when server logout fails',async()=>{
    mockSecure.set('studymate.access-token','access-1');mockSecure.set('studymate.refresh-token','refresh-1');
    jest.spyOn(globalThis,'fetch').mockResolvedValue({ok:false,status:503,text:async()=> 'offline'} as Response);
    await expect(api.auth.logout()).rejects.toMatchObject({status:503});
    expect(mockSecure.size).toBe(0);
  });

  it('sends group creation and persisted chat through their backend contracts',async()=>{
    const group={id:'g-1',name:'Study',description:'',inviteCode:'INVITE123',memberCount:1,role:'owner'};
    const post={id:'p-1',groupId:'g-1',authorId:'a-1',kind:'chat',body:'Xin chào',createdAt:'2026-12-11T00:00:00Z'};
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValueOnce({ok:true,status:201,json:async()=>group} as Response).mockResolvedValueOnce({ok:true,status:201,json:async()=>post} as Response);
    expect((await api.groups.create({name:'Study'})).inviteCode).toBe('INVITE123');
    await api.groups.createPost('g-1','chat','Xin chào');
    expect(fetchMock.mock.calls[0][0]).toContain('/groups');
    expect(fetchMock.mock.calls[1][0]).toContain('/groups/g-1/posts');
    expect(fetchMock.mock.calls[1][1]?.body).toBe(JSON.stringify({kind:'chat',body:'Xin chào'}));
  });

  it('stores document metadata and submits an assignment with the expected URLs',async()=>{
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValueOnce({ok:true,status:201,json:async()=>({id:'d-1'})} as Response).mockResolvedValueOnce({ok:true,status:204} as Response);
    await api.documents.create({title:'Lecture.pdf',mimeType:'application/pdf',storageKey:'local-key',visibility:'private'});
    await api.assignments.submit('assignment-1');
    expect(fetchMock.mock.calls[0][0]).toContain('/documents');
    expect(fetchMock.mock.calls[0][1]?.body).toContain('Lecture.pdf');
    expect(fetchMock.mock.calls[1][0]).toContain('/assignments/assignment-1/submit');
    expect(fetchMock.mock.calls[1][1]?.method).toBe('POST');
  });

  it('uses persisted bookmark, share, and group status contracts',async()=>{
    const response={ok:true,status:200,json:async()=>({id:'record-1'})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.documents.bookmark('doc-1');
    await api.documents.share('doc-1','group-1','view');
    await api.groups.updateTaskStatus('group-1','post-1','done');
    expect(fetchMock.mock.calls.map(call=>[call[0],call[1]?.method,call[1]?.body])).toEqual([
      [expect.stringContaining('/documents/doc-1/bookmark'),'POST',undefined],
      [expect.stringContaining('/documents/doc-1/shares'),'POST',JSON.stringify({groupId:'group-1',permission:'view'})],
      [expect.stringContaining('/groups/group-1/posts/post-1/status'),'PATCH',JSON.stringify({status:'done'})],
    ]);
  });

  it('uses explicit mock contracts for sample files and email invitations',async()=>{
    const response={ok:true,status:200,json:async()=>({mocked:true,downloadUrl:'data:text/plain,example'})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.documents.mockUpload('StudyMate-sample.txt','text/plain');
    await api.documents.mockDownload('doc-1');
    await api.groups.invite('group-1','member@example.test');
    expect(fetchMock.mock.calls[0]).toEqual([expect.stringContaining('/documents/mock-upload'),expect.objectContaining({method:'POST',body:JSON.stringify({title:'StudyMate-sample.txt',mimeType:'text/plain'})})]);
    expect(fetchMock.mock.calls[1][0]).toContain('/documents/doc-1/mock-download');
    expect(fetchMock.mock.calls[2][1]?.body).toBe(JSON.stringify({email:'member@example.test'}));
  });

  it('connects quiz list, attempt, and published grade requests',async()=>{
    const response={ok:true,status:200,json:async()=>({items:[]})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.quizzes.list();
    await api.grades.list();
    await api.quizzes.attempt('quiz-1',{response:'Bài làm'});
    expect(fetchMock.mock.calls[0][0]).toContain('/quizzes');
    expect(fetchMock.mock.calls[1][0]).toContain('/grades');
    expect(fetchMock.mock.calls[2][0]).toContain('/quizzes/quiz-1/attempt');
    expect(fetchMock.mock.calls[2][1]?.body).toBe(JSON.stringify({answers:{response:'Bài làm'}}));
  });

  it('marks an enrolled assignment as in progress using the persisted draft contract',async()=>{
    const response={ok:true,status:204,json:async()=>({})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.assignments.start('assignment-1');
    expect(fetchMock.mock.calls[0][0]).toContain('/assignments/assignment-1/start');
    expect(fetchMock.mock.calls[0][1]?.method).toBe('POST');
  });

  it('connects admin quiz list/create and persisted group activity',async()=>{
    const response={ok:true,status:200,json:async()=>({items:[]})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.quizzes.adminList();
    await api.quizzes.create({courseId:'course-1',title:'Quiz',opensAt:null,closesAt:null});
    await api.groups.createPost('group-1','activity','Đã họp nhóm');
    expect(fetchMock.mock.calls[0][0]).toContain('/admin/quizzes');
    expect(fetchMock.mock.calls[1][1]?.body).toBe(JSON.stringify({courseId:'course-1',title:'Quiz',opensAt:null,closesAt:null}));
    expect(fetchMock.mock.calls[2][1]?.body).toBe(JSON.stringify({kind:'activity',body:'Đã họp nhóm'}));
  });

  it('connects inbox read/delete and persisted admin broadcasts',async()=>{
    const response={ok:true,status:200,json:async()=>({items:[]})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.notifications.list();await api.notifications.markRead('note-1');await api.notifications.remove('note-1');
    await api.broadcasts.send('Lịch thi','Đã cập nhật');await api.broadcasts.list();
    expect(fetchMock.mock.calls[1][1]?.method).toBe('PATCH');
    expect(fetchMock.mock.calls[2][1]?.method).toBe('DELETE');
    expect(fetchMock.mock.calls[3][0]).toContain('/admin/notification-broadcasts');
    expect(fetchMock.mock.calls[3][1]?.body).toBe(JSON.stringify({title:'Lịch thi',body:'Đã cập nhật'}));
  });

  it('connects protected settings, audit and user management contracts',async()=>{
    const response={ok:true,status:200,json:async()=>({items:[]})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.admin.settings();await api.admin.saveSetting('maintenance_mode',true);await api.admin.audit();await api.admin.users();
    await api.admin.updateUser('user-1',{status:'locked',roles:['student']});
    expect(fetchMock.mock.calls[1][1]?.body).toBe(JSON.stringify({value:true}));
    expect(fetchMock.mock.calls[2][0]).toContain('/admin/audit');
    expect(fetchMock.mock.calls[4][1]?.body).toBe(JSON.stringify({status:'locked',roles:['student']}));
  });

  it('persists student feedback and admin responses through the same contract',async()=>{
    const response={ok:true,status:200,json:async()=>({id:'feedback-1'})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.feedback.create('bug','Lỗi lịch','Không thấy lịch');
    await api.feedback.adminList();
    await api.feedback.adminUpdate('feedback-1','closed','Đã sửa');
    expect(fetchMock.mock.calls[0][1]?.body).toBe(JSON.stringify({kind:'bug',title:'Lỗi lịch',body:'Không thấy lịch'}));
    expect(fetchMock.mock.calls[1][0]).toContain('/admin/feedback');
    expect(fetchMock.mock.calls[2][1]?.body).toBe(JSON.stringify({status:'closed',response:'Đã sửa'}));
  });

  it('persists reminder preferences using the authenticated profile contract',async()=>{
    const response={ok:true,status:200,json:async()=>({})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.preferences.get();
    await api.preferences.save({scheduleReminders:{classes:true,exams:false,deadlines:true,advanceMinutes:30}});
    expect(fetchMock.mock.calls[0][0]).toContain('/me/preferences');
    expect(fetchMock.mock.calls[1][1]?.method).toBe('PUT');
    expect(fetchMock.mock.calls[1][1]?.body).toContain('"advanceMinutes":30');
  });

  it('connects class section creation, lecturer assignment and admin timetable',async()=>{
    const response={ok:true,status:200,json:async()=>({items:[]})} as Response;
    const fetchMock=jest.spyOn(globalThis,'fetch').mockResolvedValue(response);
    await api.sections.create({courseId:'course-1',code:'23IT.B',capacity:45});
    await api.sections.update('section-1',{code:'23IT.B',capacity:40,status:'closed'});
    await api.sections.assign('section-1','lecturer-1');
    await api.sections.forCourse('course-1');
    await api.sections.enroll('section-1');
    await api.sections.unenroll('section-1');
    await api.schedule.adminList('2027-01-01T00:00:00Z','2027-02-01T00:00:00Z');
    await api.schedule.updateCourseSession('session-1',{title:'Buổi ôn tập',startsAt:'2027-01-02T00:00:00Z',endsAt:'2027-01-02T02:00:00Z'});
    await api.schedule.removeCourseSession('session-1');
    expect(fetchMock.mock.calls[0][1]?.body).toBe(JSON.stringify({courseId:'course-1',code:'23IT.B',capacity:45}));
    expect(fetchMock.mock.calls[1][1]?.body).toBe(JSON.stringify({code:'23IT.B',capacity:40,status:'closed'}));
    expect(fetchMock.mock.calls[2][1]?.body).toBe(JSON.stringify({lecturerId:'lecturer-1'}));
    expect(fetchMock.mock.calls[3][0]).toContain('/me/courses/course-1/sections');
    expect(fetchMock.mock.calls[4][1]?.method).toBe('POST');
    expect(fetchMock.mock.calls[5][1]?.method).toBe('DELETE');
    expect(fetchMock.mock.calls[6][0]).toContain('/admin/course-sessions?from=');
    expect(fetchMock.mock.calls[7][1]?.method).toBe('PUT');
    expect(fetchMock.mock.calls[8][1]?.method).toBe('DELETE');
  });
});
