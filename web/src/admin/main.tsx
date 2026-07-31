import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthResponse } from '../api/auth';
import { LanguageProvider } from '../i18n/LanguageContext';
import AdminPage from '../pages/AdminPage';
import AdminLoginPage from '../pages/AdminLoginPage';
import { clearAdminAuth, getAdminAuth } from './auth';
import '../index.css';

function AdminApp() {
  const [auth, setAuth] = useState<AuthResponse | null>(getAdminAuth);

  function handleLogout() {
    clearAdminAuth();
    setAuth(null);
  }

  if (!auth || auth.user.role !== 'admin') {
    return <AdminLoginPage onAuth={setAuth} />;
  }

  return <AdminPage auth={auth} onLogout={handleLogout} />;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <AdminApp />
    </LanguageProvider>
  </StrictMode>
);
