function resolveBaseUrl(envValue: string | undefined): string {
  if (envValue) return envValue.replace(/\/$/, '');
  if (import.meta.env.DEV) return 'http://localhost:4000';
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

const API_URL = resolveBaseUrl(import.meta.env.VITE_API_URL);

function authHeaders(token: string) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export interface AdminStats {
  totalUsers: number;
  bannedUsers: number;
  todayUsers: number;
  maleUsers: number;
  femaleUsers: number;
  onlineUsers: number;
  queueSize: number;
  activeSessions: number;
}

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  isBanned: boolean;
  bannedAt: string | null;
  createdAt: string;
  gender: string | null;
  age: number | null;
  authType: 'email' | 'google' | 'both';
  profileComplete: boolean;
}

export interface AdminUsersResponse {
  users: AdminUser[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

async function parseResponse<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'SERVER_ERROR');
  return data as T;
}

export async function fetchAdminStats(token: string): Promise<AdminStats> {
  const res = await fetch(`${API_URL}/api/admin/stats`, {
    headers: authHeaders(token),
  });
  return parseResponse<AdminStats>(res);
}

export async function fetchAdminUsers(
  token: string,
  page = 1,
  search = ''
): Promise<AdminUsersResponse> {
  const params = new URLSearchParams({ page: String(page), limit: '20' });
  if (search) params.set('search', search);

  const res = await fetch(`${API_URL}/api/admin/users?${params}`, {
    headers: authHeaders(token),
  });
  return parseResponse<AdminUsersResponse>(res);
}

export async function banUser(token: string, userId: string, banned: boolean) {
  const res = await fetch(`${API_URL}/api/admin/users/${userId}/ban`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ banned }),
  });
  return parseResponse<{ user: AdminUser }>(res);
}

export async function deleteUser(token: string, userId: string) {
  const res = await fetch(`${API_URL}/api/admin/users/${userId}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseResponse<{ ok: boolean }>(res);
}

export interface BannedWordItem {
  id: string;
  word: string;
  category: string;
  language: string;
  isActive: boolean;
}

export interface ReportGroupItem {
  reported: {
    id: string;
    email: string;
    displayName: string;
    reportCount: number;
    isSuspended: boolean;
  } | undefined;
  count: number;
  reports: Array<{
    reason: string | null;
    createdAt: string;
    reporter: { displayName: string; email: string };
  }>;
}

export interface ModerationLogItem {
  id: string;
  userId: string;
  message: string | null;
  rule: string;
  ip: string | null;
  device: string | null;
  createdAt: string;
  user: { email: string; displayName: string };
}

export async function fetchBannedWords(token: string, page = 1) {
  const res = await fetch(`${API_URL}/api/admin/banned-words?page=${page}`, {
    headers: authHeaders(token),
  });
  return parseResponse<{ items: BannedWordItem[]; total: number; pages: number }>(res);
}

export async function addBannedWord(token: string, word: string, category: string, language = 'any') {
  const res = await fetch(`${API_URL}/api/admin/banned-words`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ word, category, language }),
  });
  return parseResponse(res);
}

export async function removeBannedWord(token: string, id: string) {
  const res = await fetch(`${API_URL}/api/admin/banned-words/${id}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  });
  return parseResponse(res);
}

export async function fetchReports(token: string, page = 1) {
  const res = await fetch(`${API_URL}/api/admin/reports?page=${page}`, {
    headers: authHeaders(token),
  });
  return parseResponse<{ page: number; items: ReportGroupItem[] }>(res);
}

export async function fetchModerationLogs(token: string, page = 1) {
  const res = await fetch(`${API_URL}/api/admin/logs?page=${page}`, {
    headers: authHeaders(token),
  });
  return parseResponse<{ items: ModerationLogItem[]; total: number; page: number; pages: number }>(res);
}

export async function unbanUser(token: string, userId: string) {
  const res = await fetch(`${API_URL}/api/admin/users/${userId}/unban`, {
    method: 'PATCH',
    headers: authHeaders(token),
  });
  return parseResponse(res);
}

export async function unsuspendUser(token: string, userId: string) {
  const res = await fetch(`${API_URL}/api/admin/users/${userId}/unsuspend`, {
    method: 'PATCH',
    headers: authHeaders(token),
  });
  return parseResponse(res);
}

export async function muteUser(token: string, userId: string, muted: boolean) {
  const res = await fetch(`${API_URL}/api/admin/users/${userId}/mute`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ muted }),
  });
  return parseResponse(res);
}
