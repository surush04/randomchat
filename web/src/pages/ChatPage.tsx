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
  id?: string;
  text: string;
  from: string;
  timestamp: number;
  isMine?: boolean;
  status?: 'sent' | 'seen';
}

type ChatStatus = 'idle' | 'searching' | 'connected' | 'partner_left';

export default function ChatPage({ auth, onLogout, onAuthUpdate }: Props) {
  const { t } = useLanguage();
  const tRef = useRef(t);
  tRef.current = t;
  const [status, setStatus] = useState<ChatStatus>('idle');
  const [partnerName, setPartnerName] = useState('');
  const [partnerId, setPartnerId] = useState('');
  const [moderationNotice, setModerationNotice] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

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

    socket.on('matched', (data: { partner: { id: string; displayName: string } }) => {
      setStatus('connected');
      setPartnerName(data.partner.displayName);
      setPartnerId(data.partner.id);
      setModerationNotice('');
      setMessages([
        {
          text: tRef.current('matchedWith', { name: data.partner.displayName }),
          from: 'system',
          timestamp: Date.now(),
        },
      ]);
    });

    socket.on('message_sent', (data: { id: string; text: string; timestamp: number }) => {
      setMessages((prev) => [
        ...prev,
        {
          id: data.id,
          text: data.text,
          from: auth.user.displayName,
          timestamp: data.timestamp,
          isMine: true,
          status: 'sent',
        },
      ]);
    });

    socket.on('message_read', (data: { messageId: string }) => {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === data.messageId ? { ...msg, status: 'seen' as const } : msg
        )
      );
    });

    socket.on('moderation_error', (data: { messageKey?: string; punishment?: { warningCount: number } }) => {
      setModerationNotice(tRef.current('moderationViolation'));
      if (data.punishment?.warningCount === 1) {
        setModerationNotice(tRef.current('moderationWarning'));
      }
    });

    socket.on('report_sent', () => {
      setModerationNotice(tRef.current('reportSent'));
    });

    socket.on('message', (data: { id: string; text: string; from: string; timestamp: number }) => {
      setMessages((prev) => [...prev, { ...data, isMine: false }]);
      if (data.id) {
        socket.emit('message_seen', { messageId: data.id });
      }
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
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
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
    setInput('');
  }

  function reportPartner() {
    if (!partnerId) return;
    const reason = window.prompt(t('reportReason')) || '';
    socketRef.current?.emit('report_partner', { reason });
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
                <button type="button" className="chat-report-btn" onClick={reportPartner}>
                  {t('reportUser')}
                </button>
                <button className="btn-secondary" onClick={nextPartner}>
                  {t('next')}
                </button>
                <button className="btn-secondary" onClick={stopSearch}>
                  {t('stop')}
                </button>
              </div>
            </div>

            <div className="chat-messages" ref={messagesContainerRef}>
              <div className="chat-messages-inner">
                {moderationNotice && (
                  <div className="message system">{moderationNotice}</div>
                )}
                {messages.map((msg) => (
                  <div
                    key={msg.id ?? `${msg.timestamp}-${msg.text}`}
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
                    <div className="message-body">
                      <span className="message-text">{msg.text}</span>
                      {msg.isMine && msg.status && (
                        <span
                          className={`message-status ${msg.status === 'seen' ? 'seen' : 'sent'}`}
                          title={msg.status === 'seen' ? t('messageSeen') : t('messageSent')}
                        >
                          {msg.status === 'seen' ? '✓✓' : '✓'}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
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
