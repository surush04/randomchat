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

export async function fetchTerms(lang: string) {
  const res = await fetch(`${API_URL}/api/legal/terms?lang=${lang}`);
  return res.json();
}

export async function fetchPrivacy(lang: string) {
  const res = await fetch(`${API_URL}/api/legal/privacy?lang=${lang}`);
  return res.json();
}

export async function acceptTerms(token: string) {
  const res = await fetch(`${API_URL}/api/legal/accept`, {
    method: 'POST',
    headers: authHeaders(token),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'TERMS_ACCEPT_FAILED');
  return data;
}

export async function reportUser(token: string, userId: string, reason?: string) {
  const res = await fetch(`${API_URL}/api/legal/report`, {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify({ userId, reason }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'REPORT_FAILED');
  return data;
}
