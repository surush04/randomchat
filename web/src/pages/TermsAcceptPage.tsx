import { useEffect, useState } from 'react';
import { acceptTerms, fetchPrivacy, fetchTerms } from '../api/legal';
import { AuthResponse, storeAuth } from '../api/auth';
import { useLanguage } from '../i18n/LanguageContext';
import './Auth.css';

interface Props {
  auth: AuthResponse;
  onAccepted: (auth: AuthResponse) => void;
}

export default function TermsAcceptPage({ auth, onAccepted }: Props) {
  const { t, language } = useLanguage();
  const [terms, setTerms] = useState('');
  const [privacy, setPrivacy] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([fetchTerms(language), fetchPrivacy(language)]).then(([termsData, privacyData]) => {
      setTerms(termsData.content || '');
      setPrivacy(privacyData.content || '');
    });
  }, [language]);

  async function handleAccept() {
    if (!accepted) return;
    setLoading(true);
    setError('');
    try {
      await acceptTerms(auth.token);
      const updated = {
        ...auth,
        user: { ...auth.user, termsAccepted: true },
      };
      storeAuth(updated);
      onAccepted(updated);
    } catch {
      setError(t('termsAcceptError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card terms-card">
        <h1>{t('termsTitle')}</h1>
        <p className="auth-subtitle">{t('termsSubtitle')}</p>

        <div className="legal-box">
          <h3>{t('termsOfService')}</h3>
          <pre>{terms}</pre>
        </div>

        <div className="legal-box">
          <h3>{t('privacyPolicy')}</h3>
          <pre>{privacy}</pre>
        </div>

        <label className="terms-checkbox">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => setAccepted(e.target.checked)}
          />
          {t('termsAgree')}
        </label>

        {error && <p className="auth-error">{error}</p>}

        <button type="button" disabled={!accepted || loading} onClick={handleAccept}>
          {loading ? t('termsAccepting') : t('termsAcceptButton')}
        </button>
      </div>
    </div>
  );
}
