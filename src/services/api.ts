/**
 * StudyMate API Client
 * Backend team: replace mock handlers with real REST/GraphQL endpoints.
 * Set EXPO_PUBLIC_API_URL in .env (see .env.example).
 */

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new ApiError(res.status, text || `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    login: (email: string, password: string) =>
      request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
    register: (payload: { name: string; email: string; mssv: string; password: string }) =>
      request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
    verifyOtp: (email: string, otp: string) =>
      request('/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp }) }),
  },
  schedule: {
    getWeekly: (week?: string) => request(`/schedule${week ? `?week=${week}` : ''}`),
    getExams: () => request('/exams'),
  },
  groups: {
    list: () => request('/groups'),
    joinByCode: (code: string) =>
      request('/groups/join', { method: 'POST', body: JSON.stringify({ code }) }),
    getTasks: (groupCode: string) => request(`/groups/${groupCode}/tasks`),
  },
  documents: {
    list: (query?: string) => request(`/documents${query ? `?q=${encodeURIComponent(query)}` : ''}`),
  },
  admin: {
    getOverview: () => request('/admin/overview'),
    getUsers: () => request('/admin/users'),
    getCourses: () => request('/admin/courses'),
    getFeedbacks: () => request('/admin/feedbacks'),
  },
};
