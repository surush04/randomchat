import { useEffect, useRef, useState } from 'react';
import { AuthResponse, GOOGLE_CLIENT_ID, loginWithGoogle, storeAuth } from '../api/auth';
import { useLanguage } from '../i18n/LanguageContext';
import type { TranslationKey } from '../i18n/translations';
import GoogleIcon from './GoogleIcon';
import './GoogleSignInButton.css';

interface Props {
  onAuth: (auth: AuthResponse) => void;
  onError: (message: string) => void;
  labelKey?: TranslationKey;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            element: HTMLElement,
            config: {
              type?: string;
              size?: string;
            }
          ) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export default function GoogleSignInButton({
  onAuth,
  onError,
  labelKey = 'loginWithGoogle',
}: Props) {
  const { language, t, tError } = useLanguage();
  const hiddenBtnRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;

    const handleCredential = async (response: { credential: string }) => {
      setLoading(true);
      try {
        const auth = await loginWithGoogle(response.credential);
        storeAuth(auth);
        onAuth(auth);
      } catch (err) {
        const code = err instanceof Error ? err.message : 'GOOGLE_LOGIN_FAILED';
        onError(tError(code, 'googleLoginError'));
      } finally {
        setLoading(false);
      }
    };

    const initGoogle = () => {
      if (!window.google || !hiddenBtnRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredential,
        auto_select: false,
      });

      hiddenBtnRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(hiddenBtnRef.current, {
        type: 'standard',
        size: 'large',
      });
    };

    if (window.google) {
      initGoogle();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = initGoogle;
    document.body.appendChild(script);

    return () => {
      script.remove();
    };
  }, [onAuth, onError, tError]);

  function handleClick() {
    if (!GOOGLE_CLIENT_ID) {
      onError(t('googleNotConfigured'));
      return;
    }

    if (!window.google) {
      onError(t('connectionError'));
      return;
    }

    const googleBtn = hiddenBtnRef.current?.querySelector(
      'div[role="button"]'
    ) as HTMLElement | null;

    if (googleBtn) {
      googleBtn.click();
      return;
    }

    window.google.accounts.id.prompt();
  }

  return (
    <div className="google-signin-wrap">
      <button
        type="button"
        className="google-btn"
        onClick={handleClick}
        disabled={loading}
      >
        <GoogleIcon size={22} />
        <span>{loading ? '...' : t(labelKey)}</span>
      </button>
      <div
        ref={hiddenBtnRef}
        className="google-hidden-btn"
        aria-hidden="true"
        data-locale={language}
      />
    </div>
  );
}
