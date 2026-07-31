import { AuthResponse } from '../api/auth';

const ADMIN_AUTH_KEY = 'admin_auth';

export function getAdminAuth(): AuthResponse | null {
  const raw = localStorage.getItem(ADMIN_AUTH_KEY);
  if (!raw) return null;
  try {
    const auth = JSON.parse(raw) as AuthResponse;
    if (auth.user && !auth.user.role) {
      auth.user.role = 'user';
    }
    return auth;
  } catch {
    return null;
  }
}

export function storeAdminAuth(auth: AuthResponse) {
  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(auth));
}

export function clearAdminAuth() {
  localStorage.removeItem(ADMIN_AUTH_KEY);
}
