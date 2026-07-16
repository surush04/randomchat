import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthResponse, register, storeAuth } from '../api/auth';
import GoogleSignInButton from '../components/GoogleSignInButton';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import './Auth.css';

interface Props {
  onAuth: (auth: AuthResponse) => void;
}

export default function RegisterPage({ onAuth }: Props) {
  const { t, tError } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const auth = await register(email, password, displayName);
      storeAuth(auth);
      onAuth(auth);
    } catch (err) {
      const code = err instanceof Error ? err.message : 'REGISTER_FAILED';
      setError(tError(code, 'registerError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{t('register')}</h1>
        <p className="auth-subtitle">{t('appSubtitle')}</p>

        <GoogleSignInButton
          onAuth={onAuth}
          onError={setError}
          labelKey="registerWithGoogle"
        />

        <div className="auth-divider">
          <span>{t('or')}</span>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            {t('nameInChat')}
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t('yourName')}
              required
              maxLength={30}
            />
          </label>

          <label>
            {t('email')}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              required
            />
          </label>

          <label>
            {t('password')}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('passwordMin')}
              required
              minLength={6}
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? t('registering') : t('register')}
          </button>
        </form>

        <p className="auth-link">
          <Link to="/">{t('hasAccount')}</Link>
        </p>

        <div className="auth-lang-bottom">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
