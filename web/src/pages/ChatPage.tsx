import { FormEvent, useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { AuthResponse, clearAuth, SOCKET_URL } from '../api/auth';
import FilterSection from '../components/FilterSection';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useLanguage } from '../i18n/LanguageContext';
import './Chat.css';

interface Props {
  auth: AuthResponse;
  onLogout: () => void;
  onAuthUpdate: (auth: AuthResponse) => void;
}

interface Message {
  text: string;
  from: string;
  timestamp: number;
  isMine?: boolean;
}

type ChatStatus = 'idle' | 'searching' | 'connected' | 'partner_left';

export default function ChatPage({ auth, onLogout, onAuthUpdate }: Props) {
  const { t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;
  const [status, setStatus] = useState<ChatStatus>('idle');
  const [partnerName, setPartnerName] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const socket = io(SOCKET_URL, {
      auth: { token: auth.token },
    });

    socketRef.current = socket;

    socket.on('searching', () => {
      setStatus('searching');
      setPartnerName('');
      setMessages([]);
    });

    socket.on('matched', (data: { partner: { displayName: string } }) => {
      setStatus('connected');
      setPartnerName(data.partner.displayName);
      setMessages([
        {
          text: tRef.current('matchedWith', { name: data.partner.displayName }),
          from: 'system',
          timestamp: Date.now(),
        },
      ]);
    });

    socket.on('message', (data: { text: string; from: string; timestamp: number }) => {
      setMessages((prev) => [...prev, { ...data, isMine: false }]);
    });

    socket.on('partner_left', () => {
      setStatus('partner_left');
      setMessages((prev) => [
        ...prev,
        { text: tRef.current('partnerLeft'), from: 'system', timestamp: Date.now() },
      ]);
    });

    socket.on('partner_disconnected', () => {
      setStatus('partner_left');
      setMessages((prev) => [
        ...prev,
        { text: tRef.current('partnerDisconnected'), from: 'system', timestamp: Date.now() },
      ]);
    });

    socket.on('connect_error', () => {
      setStatus('idle');
    });

    return () => {
      socket.disconnect();
    };
  }, [auth.token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function startSearch() {
    socketRef.current?.emit('find_partner');
    setStatus('searching');
  }

  function nextPartner() {
    socketRef.current?.emit('next_partner');
    setStatus('searching');
    setMessages([]);
  }

  function stopSearch() {
    socketRef.current?.emit('stop_search');
    setStatus('idle');
    setMessages([]);
    setPartnerName('');
  }

  function sendMessage(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || status !== 'connected') return;

    socketRef.current?.emit('send_message', { text });
    setMessages((prev) => [
      ...prev,
      { text, from: auth.user.displayName, timestamp: Date.now(), isMine: true },
    ]);
    setInput('');
  }

  function handleLogout() {
    socketRef.current?.disconnect();
    clearAuth();
    onLogout();
  }

  return (
    <div className="chat-page">
      <header className="chat-header">
        <div>
          <h1>{t('appName')}</h1>
          <span className="chat-user">{auth.user.displayName}</span>
        </div>
        <div className="chat-header-actions">
          <button className="btn-logout" onClick={handleLogout}>
            {t('logout')}
          </button>
        </div>
      </header>

      <main className="chat-main">
        {status === 'idle' && (
          <div className="chat-welcome">
            <FilterSection auth={auth} onUpdate={onAuthUpdate} />
            <h2>{t('welcome')}</h2>
            <p>{t('welcomeDesc')}</p>
            <button className="btn-primary" onClick={startSearch}>
              {t('startSearch')}
            </button>
          </div>
        )}

        {status === 'searching' && (
          <div className="chat-welcome">
            <FilterSection auth={auth} onUpdate={onAuthUpdate} disabled />
            <div className="spinner" />
            <h2>{t('searching')}</h2>
            <p>{t('searchingDesc')}</p>
            <button className="btn-secondary" onClick={stopSearch}>
              {t('cancel')}
            </button>
          </div>
        )}

        {(status === 'connected' || status === 'partner_left') && (
          <div className="chat-room">
            <div className="chat-room-header">
              <span>
                {status === 'connected'
                  ? t('chatWith', { name: partnerName })
                  : t('partnerLeft')}
              </span>
              <div className="chat-actions">
                <button className="btn-secondary" onClick={nextPartner}>
                  {t('next')}
                </button>
                <button className="btn-secondary" onClick={stopSearch}>
                  {t('stop')}
                </button>
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`message ${
                    msg.from === 'system'
                      ? 'system'
                      : msg.isMine
                        ? 'mine'
                        : 'theirs'
                  }`}
                >
                  {msg.from !== 'system' && (
                    <span className="message-author">{msg.isMine ? t('you') : msg.from}</span>
                  )}
                  <span className="message-text">{msg.text}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {status === 'connected' && (
              <form className="chat-input" onSubmit={sendMessage}>
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t('messagePlaceholder')}
                  maxLength={1000}
                  autoFocus
                />
                <button type="submit" disabled={!input.trim()}>
                  {t('send')}
                </button>
              </form>
            )}
          </div>
        )}
      </main>

      <footer className="chat-footer">
        <LanguageSwitcher />
      </footer>
    </div>
  );
}
