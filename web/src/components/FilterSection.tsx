import { FormEvent, useState } from 'react';
import {
  AuthResponse,
  Gender,
  ProfileInput,
  SearchGender,
  storeAuth,
  updateProfile,
} from '../api/auth';
import { useLanguage } from '../i18n/LanguageContext';
import './FilterSection.css';

interface Props {
  auth: AuthResponse;
  onUpdate: (auth: AuthResponse) => void;
  disabled?: boolean;
}

export default function FilterSection({ auth, onUpdate, disabled }: Props) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [gender, setGender] = useState<Gender>(auth.user.gender || 'male');
  const [searchGender, setSearchGender] = useState<SearchGender>(
    auth.user.searchGender || 'any'
  );
  const [age, setAge] = useState(String(auth.user.age ?? 18));
  const [searchAgeMin, setSearchAgeMin] = useState(String(auth.user.searchAgeMin ?? 18));
  const [searchAgeMax, setSearchAgeMax] = useState(String(auth.user.searchAgeMax ?? 35));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  function genderLabel(value: string) {
    if (value === 'male') return t('male');
    if (value === 'female') return t('female');
    return t('any');
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSaved(false);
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
      onUpdate(updated);
      setSaved(true);
      setOpen(false);
    } catch {
      setError(t('profileError'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`filter-section ${disabled ? 'disabled' : ''}`}>
      <button
        type="button"
        className="filter-toggle"
        onClick={() => !disabled && setOpen(!open)}
        disabled={disabled}
      >
        <span className="filter-title">{t('filtersTitle')}</span>
        <span className="filter-arrow">{open ? '▲' : '▼'}</span>
      </button>

      {!open && (
        <div className="filter-summary">
          <span>
            {t('myGender')}: <b>{genderLabel(gender)}</b>
          </span>
          <span>
            {t('searchGenderLabel')}: <b>{genderLabel(searchGender)}</b>
          </span>
          <span>
            {t('myAge')}: <b>{age}</b>
          </span>
          <span>
            {t('ageFrom')}–{t('ageTo')}: <b>{searchAgeMin}–{searchAgeMax}</b>
          </span>
        </div>
      )}

      {open && (
        <form className="filter-form" onSubmit={handleSave}>
          <label>
            {t('myGender')}
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
            >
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

          <div className="filter-age-range">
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

          {error && <p className="filter-error">{error}</p>}
          {saved && <p className="filter-saved">{t('filtersSaved')}</p>}

          <button type="submit" className="filter-save-btn" disabled={loading}>
            {loading ? '...' : t('saveFilters')}
          </button>
        </form>
      )}
    </div>
  );
}
