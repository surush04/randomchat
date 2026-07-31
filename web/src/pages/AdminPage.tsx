import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  AdminStats,
  AdminUser,
  BannedWordItem,
  ModerationLogItem,
  ReportGroupItem,
  addBannedWord,
  banUser,
  deleteUser,
  fetchAdminStats,
  fetchAdminUsers,
  fetchBannedWords,
  fetchModerationLogs,
  fetchReports,
  removeBannedWord,
  unbanUser,
  unsuspendUser,
} from '../api/admin';
import { AuthResponse } from '../api/auth';
import { clearAdminAuth } from '../admin/auth';
import { useLanguage } from '../i18n/LanguageContext';
import './Admin.css';

interface Props {
  auth: AuthResponse;
  onLogout: () => void;
}

type AdminTab = 'users' | 'words' | 'reports' | 'logs';

const WORD_CATEGORIES = [
  'profanity',
  'insults',
  'hate_speech',
  'racism',
  'threats',
  'terrorism',
  'extremism',
  'pornography',
  'child_sexual',
  'spam',
  'scam',
  'phishing',
  'drugs',
  'prostitution',
];

export default function AdminPage({ auth, onLogout }: Props) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<AdminTab>('users');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [words, setWords] = useState<BannedWordItem[]>([]);
  const [reports, setReports] = useState<ReportGroupItem[]>([]);
  const [logs, setLogs] = useState<ModerationLogItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newWord, setNewWord] = useState('');
  const [newCategory, setNewCategory] = useState(WORD_CATEGORIES[0]);
  const [newLanguage, setNewLanguage] = useState('any');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const statsData = await fetchAdminStats(auth.token);
      setStats(statsData);

      if (tab === 'users') {
        const usersData = await fetchAdminUsers(auth.token, page, query);
        setUsers(usersData.users);
        setPages(usersData.pages);
      } else if (tab === 'words') {
        const wordsData = await fetchBannedWords(auth.token, page);
        setWords(wordsData.items);
        setPages(wordsData.pages);
      } else if (tab === 'reports') {
        const reportsData = await fetchReports(auth.token, page);
        setReports(reportsData.items ?? []);
        setPages(1);
      } else if (tab === 'logs') {
        const logsData = await fetchModerationLogs(auth.token, page);
        setLogs(logsData.items ?? []);
        setPages(logsData.pages ?? 1);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SERVER_ERROR');
    } finally {
      setLoading(false);
    }
  }, [auth.token, page, query, tab]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setPage(1);
  }, [tab]);

  useEffect(() => {
    const timer = setInterval(() => {
      fetchAdminStats(auth.token).then(setStats).catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
  }, [auth.token]);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    setPage(1);
    setQuery(search.trim());
  }

  async function handleBan(user: AdminUser) {
    if (!confirm(user.isBanned ? t('adminUnbanConfirm') : t('adminBanConfirm'))) return;
    try {
      await banUser(auth.token, user.id, !user.isBanned);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SERVER_ERROR');
    }
  }

  async function handleDelete(user: AdminUser) {
    if (!confirm(t('adminDeleteConfirm'))) return;
    try {
      await deleteUser(auth.token, user.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SERVER_ERROR');
    }
  }

  async function handleUnban(userId: string) {
    if (!confirm(t('adminUnbanConfirm'))) return;
    try {
      await unbanUser(auth.token, userId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SERVER_ERROR');
    }
  }

  async function handleUnsuspend(userId: string) {
    try {
      await unsuspendUser(auth.token, userId);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SERVER_ERROR');
    }
  }

  async function handleAddWord(e: FormEvent) {
    e.preventDefault();
    if (!newWord.trim()) return;
    try {
      await addBannedWord(auth.token, newWord.trim(), newCategory, newLanguage);
      setNewWord('');
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SERVER_ERROR');
    }
  }

  async function handleRemoveWord(id: string) {
    if (!confirm(t('adminDeleteConfirm'))) return;
    try {
      await removeBannedWord(auth.token, id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SERVER_ERROR');
    }
  }

  function handleLogout() {
    clearAdminAuth();
    onLogout();
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleString();
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <h1>{t('adminTitle')}</h1>
        <div className="admin-header-actions">
          <button className="btn-admin" onClick={handleLogout}>
            {t('logout')}
          </button>
        </div>
      </header>

      <main className="admin-main">
        {error && <div className="admin-error">{error}</div>}

        {stats && (
          <div className="admin-stats">
            <div className="admin-stat-card">
              <div className="label">{t('adminTotalUsers')}</div>
              <div className="value">{stats.totalUsers}</div>
            </div>
            <div className="admin-stat-card">
              <div className="label">{t('adminOnline')}</div>
              <div className="value">{stats.onlineUsers}</div>
            </div>
            <div className="admin-stat-card">
              <div className="label">{t('adminActiveChats')}</div>
              <div className="value">{stats.activeSessions}</div>
            </div>
            <div className="admin-stat-card">
              <div className="label">{t('adminInQueue')}</div>
              <div className="value">{stats.queueSize}</div>
            </div>
            <div className="admin-stat-card">
              <div className="label">{t('adminToday')}</div>
              <div className="value">{stats.todayUsers}</div>
            </div>
            <div className="admin-stat-card">
              <div className="label">{t('adminBanned')}</div>
              <div className="value">{stats.bannedUsers}</div>
            </div>
            <div className="admin-stat-card">
              <div className="label">{t('adminMaleUsers')}</div>
              <div className="value">{stats.maleUsers}</div>
            </div>
            <div className="admin-stat-card">
              <div className="label">{t('adminFemaleUsers')}</div>
              <div className="value">{stats.femaleUsers}</div>
            </div>
          </div>
        )}

        <div className="admin-tabs">
          {(['users', 'words', 'reports', 'logs'] as AdminTab[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`admin-tab ${tab === key ? 'active' : ''}`}
              onClick={() => setTab(key)}
            >
              {key === 'users' && t('adminTabUsers')}
              {key === 'words' && t('adminTabWords')}
              {key === 'reports' && t('adminTabReports')}
              {key === 'logs' && t('adminTabLogs')}
            </button>
          ))}
        </div>

        {tab === 'users' && (
          <>
            <form className="admin-toolbar" onSubmit={handleSearch}>
              <input
                className="admin-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t('adminSearchPlaceholder')}
              />
              <button type="submit" className="btn-admin">
                {t('adminSearch')}
              </button>
            </form>

            <div className="admin-table-wrap">
              {loading ? (
                <div className="admin-loading">{t('adminLoading')}</div>
              ) : users.length === 0 ? (
                <div className="admin-empty">{t('adminNoUsers')}</div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('email')}</th>
                      <th>{t('yourName')}</th>
                      <th>{t('adminRegistered')}</th>
                      <th>{t('adminAuthType')}</th>
                      <th>{t('adminStatus')}</th>
                      <th>{t('adminActions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id}>
                        <td>{user.email}</td>
                        <td>{user.displayName}</td>
                        <td>{formatDate(user.createdAt)}</td>
                        <td>{user.authType}</td>
                        <td>
                          {user.role === 'admin' && (
                            <span className="admin-badge admin">{t('adminRoleAdmin')}</span>
                          )}{' '}
                          {user.isBanned ? (
                            <span className="admin-badge banned">{t('adminBannedLabel')}</span>
                          ) : (
                            <span className="admin-badge active">{t('adminActiveLabel')}</span>
                          )}
                        </td>
                        <td>
                          <div className="admin-actions">
                            {user.role !== 'admin' && (
                              <>
                                <button
                                  className={`btn-admin ${user.isBanned ? '' : 'warn'}`}
                                  onClick={() => handleBan(user)}
                                >
                                  {user.isBanned ? t('adminUnban') : t('adminBan')}
                                </button>
                                {user.isBanned && (
                                  <button className="btn-admin" onClick={() => handleUnban(user.id)}>
                                    {t('adminUnban')}
                                  </button>
                                )}
                                <button
                                  className="btn-admin danger"
                                  onClick={() => handleDelete(user)}
                                >
                                  {t('adminDelete')}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'words' && (
          <>
            <form className="admin-toolbar" onSubmit={handleAddWord}>
              <input
                className="admin-search"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder={t('adminWord')}
              />
              <select
                className="admin-select"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                {WORD_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <select
                className="admin-select"
                value={newLanguage}
                onChange={(e) => setNewLanguage(e.target.value)}
              >
                <option value="any">any</option>
                <option value="ru">ru</option>
                <option value="tg">tg</option>
                <option value="en">en</option>
              </select>
              <button type="submit" className="btn-admin">
                {t('adminAddWord')}
              </button>
            </form>

            <div className="admin-table-wrap">
              {loading ? (
                <div className="admin-loading">{t('adminLoading')}</div>
              ) : words.length === 0 ? (
                <div className="admin-empty">{t('adminNoUsers')}</div>
              ) : (
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>{t('adminWord')}</th>
                      <th>{t('adminCategory')}</th>
                      <th>Lang</th>
                      <th>{t('adminStatus')}</th>
                      <th>{t('adminActions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {words.map((word) => (
                      <tr key={word.id}>
                        <td>{word.word}</td>
                        <td>{word.category}</td>
                        <td>{word.language}</td>
                        <td>
                          <span
                            className={`admin-badge ${word.isActive ? 'active' : 'banned'}`}
                          >
                            {word.isActive ? t('adminActiveLabel') : t('adminBannedLabel')}
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn-admin danger"
                            onClick={() => handleRemoveWord(word.id)}
                          >
                            {t('adminDelete')}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {tab === 'reports' && (
          <div className="admin-table-wrap">
            {loading ? (
              <div className="admin-loading">{t('adminLoading')}</div>
            ) : reports.length === 0 ? (
              <div className="admin-empty">{t('adminNoUsers')}</div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t('yourName')}</th>
                    <th>{t('email')}</th>
                    <th>Reports</th>
                    <th>{t('adminStatus')}</th>
                    <th>{t('adminActions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((group) => {
                    const user = group.reported;
                    if (!user) return null;
                    return (
                      <tr key={user.id}>
                        <td>{user.displayName}</td>
                        <td>{user.email}</td>
                        <td>{group.count}</td>
                        <td>
                          {user.isSuspended ? (
                            <span className="admin-badge banned">{t('adminBannedLabel')}</span>
                          ) : (
                            <span className="admin-badge active">{t('adminActiveLabel')}</span>
                          )}
                        </td>
                        <td>
                          <div className="admin-actions">
                            {user.isSuspended && (
                              <button
                                className="btn-admin"
                                onClick={() => handleUnsuspend(user.id)}
                              >
                                Unsuspend
                              </button>
                            )}
                            <button
                              className="btn-admin warn"
                              onClick={() => handleUnban(user.id)}
                            >
                              {t('adminUnban')}
                            </button>
                          </div>
                          <details className="admin-report-details">
                            <summary>{t('reportReason')}</summary>
                            <ul>
                              {group.reports.map((r, i) => (
                                <li key={i}>
                                  {r.reporter.displayName}: {r.reason || '—'} (
                                  {formatDate(r.createdAt)})
                                </li>
                              ))}
                            </ul>
                          </details>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {tab === 'logs' && (
          <div className="admin-table-wrap">
            {loading ? (
              <div className="admin-loading">{t('adminLoading')}</div>
            ) : logs.length === 0 ? (
              <div className="admin-empty">{t('adminNoUsers')}</div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>{t('yourName')}</th>
                    <th>{t('email')}</th>
                    <th>Message</th>
                    <th>Rule</th>
                    <th>IP</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td>{log.user.displayName}</td>
                      <td>{log.user.email}</td>
                      <td className="admin-log-message">{log.message || '—'}</td>
                      <td>{log.rule}</td>
                      <td>{log.ip || '—'}</td>
                      <td>{formatDate(log.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {pages > 1 && tab !== 'reports' && (
          <div className="admin-pagination">
            <button
              className="btn-admin"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ←
            </button>
            <span>
              {page} / {pages}
            </span>
            <button
              className="btn-admin"
              disabled={page >= pages}
              onClick={() => setPage((p) => p + 1)}
            >
              →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
