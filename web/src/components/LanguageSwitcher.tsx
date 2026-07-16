import { LANGUAGES } from '../i18n/translations';
import { useLanguage } from '../i18n/LanguageContext';
import './LanguageSwitcher.css';

export default function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="lang-switcher">
      {LANGUAGES.map((lang) => (
        <button
          key={lang.code}
          className={language === lang.code ? 'active' : ''}
          onClick={() => setLanguage(lang.code)}
          type="button"
        >
          {lang.code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
