import { FormEvent, useState } from 'react';
import { AuthResponse, login } from '../api/auth';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import { storeAdminAuth } from '../admin/auth';
import '../pages/Auth.css';

interface Props {
  onAuth: (auth: AuthResponse) => void;
}

export default function AdminLoginPage({ onAuth }: Props) {
  const { t, tError } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth = await login(email, password);
      if (auth.user.role !== 'admin') {
        setError(t('adminAccessDenied'));
        return;
      }
      storeAdminAuth(auth);
      onAuth(auth);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'LOGIN_FAILED';
      setError(tError(code, 'loginError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{t('adminTitle')}</h1>
        <p className="auth-subtitle">{t('adminLoginDesc')}</p>

        <form onSubmit={handleSubmit}>
          <label>
            {t('email')}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@email.com"
              required
              autoFocus
            />
          </label>

          <label>
            {t('password')}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? t('loggingIn') : t('adminLogin')}
          </button>
        </form>

        <div className="auth-lang-bottom">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
