function resolveBaseUrl(envValue: string | undefined): string {
  if (envValue) return envValue.replace(/\/$/, '');
  if (import.meta.env.DEV) return 'http://localhost:4000';
  if (typeof window !== 'undefined') return window.location.origin;
  return '';
}

const API_URL = resolveBaseUrl(import.meta.env.VITE_API_URL);
const SOCKET_URL = resolveBaseUrl(import.meta.env.VITE_SOCKET_URL);

export type Gender = 'male' | 'female';
export type SearchGender = 'male' | 'female' | 'any';

export interface User {
  id: string;
  email: string;
  displayName: string;
  gender: Gender | null;
  searchGender: SearchGender | null;
  age: number | null;
  searchAgeMin: number | null;
  searchAgeMax: number | null;
  profileComplete: boolean;
  role: 'user' | 'admin';
  isBanned: boolean;
  termsAccepted: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ProfileInput {
  gender: Gender;
  searchGender: SearchGender;
  age: number;
  searchAgeMin: number;
  searchAgeMax: number;
}

export async function register(
  email: string,
  password: string,
  displayName: string
): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, displayName }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'REGISTER_FAILED');
  return data;
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'LOGIN_FAILED');
  return data;
}

export async function loginWithGoogle(idToken: string): Promise<AuthResponse> {
  const res = await fetch(`${API_URL}/api/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'GOOGLE_LOGIN_FAILED');
  return data;
}

export async function updateProfile(
  token: string,
  profile: ProfileInput
): Promise<User> {
  const res = await fetch(`${API_URL}/api/auth/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(profile),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'PROFILE_UPDATE_FAILED');
  return data.user;
}

export const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

export function getStoredAuth(): AuthResponse | null {
  const raw = localStorage.getItem('auth');
  if (!raw) return null;
  try {
    const auth = JSON.parse(raw) as AuthResponse;
    if (auth.user && auth.user.profileComplete === undefined) {
      auth.user.profileComplete = false;
    }
    if (auth.user && !auth.user.role) {
      auth.user.role = 'user';
    }
    if (auth.user && auth.user.isBanned === undefined) {
      auth.user.isBanned = false;
    }
    if (auth.user && auth.user.termsAccepted === undefined) {
      auth.user.termsAccepted = false;
    }
    return auth;
  } catch {
    return null;
  }
}

export function storeAuth(auth: AuthResponse) {
  localStorage.setItem('auth', JSON.stringify(auth));
}

export function clearAuth() {
  localStorage.removeItem('auth');
}

export { SOCKET_URL };
