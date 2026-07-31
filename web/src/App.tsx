import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState } from 'react';
import { AuthResponse, getStoredAuth } from './api/auth';
import { LanguageProvider } from './i18n/LanguageContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfileSetupPage from './pages/ProfileSetupPage';
import TermsAcceptPage from './pages/TermsAcceptPage';
import ChatPage from './pages/ChatPage';

export default function App() {
  const [auth, setAuth] = useState<AuthResponse | null>(getStoredAuth);

  return (
    <LanguageProvider>
      {!auth ? (
        <BrowserRouter>
          <Routes>
            <Route path="/register" element={<RegisterPage onAuth={setAuth} />} />
            <Route path="*" element={<LoginPage onAuth={setAuth} />} />
          </Routes>
        </BrowserRouter>
      ) : !auth.user.termsAccepted ? (
        <TermsAcceptPage auth={auth} onAccepted={setAuth} />
      ) : !auth.user.profileComplete ? (
        <ProfileSetupPage auth={auth} onComplete={setAuth} />
      ) : (
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <ChatPage auth={auth} onLogout={() => setAuth(null)} onAuthUpdate={setAuth} />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      )}
    </LanguageProvider>
  );
}
