import { FormEvent, useState } from 'react';
import {
  AuthResponse,
  Gender,
  ProfileInput,
  SearchGender,
  storeAuth,
  updateProfile,
} from '../api/auth';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import './Auth.css';

interface Props {
  auth: AuthResponse;
  onComplete: (auth: AuthResponse) => void;
}

export default function ProfileSetupPage({ auth, onComplete }: Props) {
  const { t } = useLanguage();
  const [gender, setGender] = useState<Gender>('male');
  const [searchGender, setSearchGender] = useState<SearchGender>('any');
  const [age, setAge] = useState('18');
  const [searchAgeMin, setSearchAgeMin] = useState('18');
  const [searchAgeMax, setSearchAgeMax] = useState('35');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const profile: ProfileInput = {
      gender,
      searchGender,
      age: Number(age),
      searchAgeMin: Number(searchAgeMin),
      searchAgeMax: Number(searchAgeMax),
    };

    try {
      const user = await updateProfile(auth.token, profile);
      const updated = { ...auth, user };
      storeAuth(updated);
      onComplete(updated);
    } catch {
      setError(t('profileError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>{t('profileSetup')}</h1>
        <p className="auth-subtitle">{t('profileSetupDesc')}</p>

        <form onSubmit={handleSubmit}>
          <label>
            {t('myGender')}
            <select value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
              <option value="male">{t('male')}</option>
              <option value="female">{t('female')}</option>
            </select>
          </label>

          <label>
            {t('searchGenderLabel')}
            <select
              value={searchGender}
              onChange={(e) => setSearchGender(e.target.value as SearchGender)}
            >
              <option value="male">{t('male')}</option>
              <option value="female">{t('female')}</option>
              <option value="any">{t('any')}</option>
            </select>
          </label>

          <label>
            {t('myAge')}
            <input
              type="number"
              min={13}
              max={99}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              required
            />
          </label>

          <div className="age-range">
            <label>
              {t('ageFrom')}
              <input
                type="number"
                min={13}
                max={99}
                value={searchAgeMin}
                onChange={(e) => setSearchAgeMin(e.target.value)}
                required
              />
            </label>
            <label>
              {t('ageTo')}
              <input
                type="number"
                min={13}
                max={99}
                value={searchAgeMax}
                onChange={(e) => setSearchAgeMax(e.target.value)}
                required
              />
            </label>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" disabled={loading}>
            {loading ? '...' : t('saveAndContinue')}
          </button>
        </form>

        <div className="auth-lang-bottom">
          <LanguageSwitcher />
        </div>
      </div>
    </div>
  );
}
