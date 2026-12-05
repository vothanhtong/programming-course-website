import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import authApi from '../../api/authApi';
import { messageService } from '../../services/messageService';
import ImageUploader from '../../components/ui/ImageUploader/ImageUploader';
import Navbar from '../../components/layout/Navbar/Navbar';
import Footer from '../../components/layout/Footer/Footer';
import { getImageUrl } from '../../utils';
import { useTranslation } from 'react-i18next';
import { isValidPhone } from '../../utils';
import { useTheme } from '../../contexts/ThemeContext';

type Tab = 'profile' | 'courses' | 'messages' | 'password';

const inputCls = 'w-full px-4 py-3 rounded-xl text-sm outline-none transition-all';
const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.currentTarget.style.borderColor = 'rgba(59,130,246,0.6)';
  e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(59,130,246,0.1)';
};
const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.currentTarget.style.borderColor = 'rgba(59,130,246,0.2)';
  e.currentTarget.style.boxShadow   = 'none';
};

const Alert: React.FC<{ msg: string }> = ({ msg }) => {
  const ok = msg.includes('thành công') || msg.toLowerCase().includes('success');
  return (
    <div className="px-4 py-2.5 rounded-xl text-sm" style={{
      background: ok ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
      border: `1px solid ${ok ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.25)'}`,
      color: ok ? '#34d399' : '#f87171',
    }}>
      {msg}
    </div>
  );
};

const ProfilePage: React.FC = () => {
  const { student, loading, logout, updateProfile  } = useAuthStore();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const cardStyle: React.CSSProperties = {
    background: isDark ? 'rgba(15,23,42,0.85)' : '#ffffff',
    border: isDark ? '1px solid rgba(59,130,246,0.15)' : '1px solid #e2e8f0',
    boxShadow: isDark ? '0 4px 24px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.04)',
    backdropFilter: 'blur(12px)',
  };

  const inputStyle: React.CSSProperties = {
    background: isDark ? 'rgba(30,41,59,0.8)' : '#ffffff',
    border: isDark ? '1px solid rgba(59,130,246,0.2)' : '1px solid #cbd5e1',
    color: isDark ? '#e2e8f0' : '#0f172a',
  };

  // ── All hooks must be declared before any early return ──
  const [tab, setTab] = useState<Tab>('profile');

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone:    '',
    bio:      '',
    avatar:   '',
  });
  const [profileMsg, setProfileMsg]         = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  const [pwForm, setPwForm]       = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwMsg, setPwMsg]         = useState('');
  const [pwError, setPwError]     = useState('');
  const [pwLoading, setPwLoading] = useState(false);
  const [showPw, setShowPw]       = useState(false);

  const [myMessages, setMyMessages]   = useState<any[]>([]);
  const [msgsLoading, setMsgsLoading] = useState(false);
  const [newMsg, setNewMsg]           = useState('');
  const [sendingMsg, setSendingMsg]   = useState(false);
  const [msgSentOk, setMsgSentOk]     = useState('');
  const [msgError, setMsgError]       = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Sync profileForm khi student load xong
  useEffect(() => {
    if (student) {
      setProfileForm({
        fullName: student.fullName || '',
        phone:    student.phone    || '',
        bio:      student.bio      || '',
        avatar:   student.avatar   || '',
      });
    }
  }, [student]);

  // Redirect nếu chưa đăng nhập
  useEffect(() => {
    if (!loading && !student) {
      navigate('/login', { state: { from: '/profile' } });
    }
  }, [loading, student, navigate]);

  const fetchMyMessages = useCallback(async () => {
    if (!student?.email) return;
    setMsgsLoading(true);
    try {
      const res = await authApi.getMyMessages();
      setMyMessages(res.messages || []);
    } catch {
      // silent
    } finally {
      setMsgsLoading(false);
    }
  }, [student?.email]);

  // Initial fetch when switching to messages tab
  useEffect(() => {
    if (tab === 'messages') fetchMyMessages();
  }, [tab, fetchMyMessages]);

  // Auto-refresh polling for messages tab (every 30 seconds)
  useEffect(() => {
    if (tab !== 'messages' || !student?.email) return;

    const pollInterval = setInterval(() => {
      // Silent refresh without showing loading state
      authApi.getMyMessages()
        .then(res => setMyMessages(res.messages || []))
        .catch(() => {/* silent */});
    }, 30000); // 30 seconds

    // Cleanup interval on unmount or tab change
    return () => clearInterval(pollInterval);
  }, [tab, student?.email]);

  useEffect(() => {
    if (tab !== 'messages') return;
    const timer = setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 150);
    return () => clearTimeout(timer);
  }, [myMessages, tab]);

  const handleLogout = useCallback(() => { logout(); navigate('/'); }, [logout, navigate]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg('');
    if (!isValidPhone(profileForm.phone)) { setProfileMsg(t('common.phone_invalid', 'Số điện thoại không hợp lệ (9–15 chữ số)')); return; }
    setProfileLoading(true);
    try {
      await updateProfile(profileForm);
      setProfileMsg(t('profile.update_success'));
    } catch (err: any) {
      setProfileMsg(err?.message || t('common.error_occurred'));
    } finally { setProfileLoading(false); }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(''); setPwMsg('');
    if (pwForm.newPassword !== pwForm.confirm) { setPwError(t('profile.password_mismatch')); return; }
    if (pwForm.newPassword.length < 6) { setPwError(t('profile.password_min_length')); return; }
    setPwLoading(true);
    try {
      await authApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setPwMsg(t('profile.password_change_success'));
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) {
      setPwError(err?.message || t('common.error_occurred'));
    } finally { setPwLoading(false); }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsg.trim() || !student) return;
    setSendingMsg(true); setMsgError(''); setMsgSentOk('');
    try {
      await messageService.sendMessage({
        name:    student.fullName,
        email:   student.email,
        phone:   student.phone || '',
        message: newMsg.trim(),
      });
      setNewMsg('');
      setMsgSentOk(t('profile.message_sent_ok'));
      await fetchMyMessages();
    } catch (err: any) {
      setMsgError(err?.message || t('profile.send_failed'));
    } finally { setSendingMsg(false); }
  };

  // ── Early return AFTER all hooks ──
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center transition-colors duration-200"
      style={{ background: isDark ? '#020817' : '#f8fafc' }}>
      <div style={{ color: isDark ? '#60a5fa' : '#1d4ed8', fontSize: 16 }} className="animate-pulse font-semibold">
        {t('profile.loading')}
      </div>
    </div>
  );

  if (!student) return null;

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: 'profile',  label: t('profile.tab_profile'),  icon: '👤' },
    { key: 'courses',  label: t('profile.tab_courses'),  icon: '📚' },
    { key: 'messages', label: t('profile.tab_messages'), icon: '💬' },
    { key: 'password', label: t('profile.tab_password'), icon: '🔒' },
  ];

  return (
    <div className="page-transition min-h-screen flex flex-col w-full overflow-x-hidden transition-colors duration-200" style={{ background: isDark ? 'linear-gradient(135deg, #020817 0%, #0f172a 60%, #0d1526 100%)' : '#f8fafc' }}>
      <Navbar />
      <main className="flex-grow w-full pt-24 pb-16 relative">
        {isDark && (
          <>
            <div className="fixed inset-0 pointer-events-none" style={{
              backgroundImage: 'linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }} />
            <div className="fixed top-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)', filter: 'blur(40px)' }} />
            <div className="fixed bottom-[-100px] left-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', filter: 'blur(40px)' }} />
          </>
        )}

        <div className="container relative z-10">
          <div className="mb-8">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">{t('profile.my_account')}</h1>
            <p className="text-sm mt-1" style={{ color: '#64748b' }}>{t('profile.manage_info')}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8">
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-4">
              <div className="rounded-2xl p-6 text-center" style={cardStyle}>
                <div className="relative inline-block mb-4">
                  <div className="w-20 h-20 rounded-full overflow-hidden mx-auto flex items-center justify-center text-white text-3xl font-bold"
                    style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)' }}>
                    {student.avatar
                      ? <img src={getImageUrl(student.avatar)} alt={student.fullName} className="w-full h-full object-cover" />
                      : student.fullName[0]?.toUpperCase()}
                  </div>
                  <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 bg-green-400"
                    style={{ borderColor: '#0f172a' }} />
                </div>
                <div className="font-bold text-base text-slate-900 dark:text-white">{student.fullName}</div>
                <div className="text-xs mt-1 truncate" style={{ color: '#64748b' }}>{student.email}</div>
                {student.enrolledCourses && (
                  <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
                    style={{ background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)', color: '#60a5fa' }}>
                    {t('profile.courses_count', { count: student.enrolledCourses.length })}
                  </div>
                )}
              </div>

              <div className="rounded-2xl overflow-hidden" style={cardStyle}>
                {tabs.map(t => (
                  <button key={t.key} onClick={() => setTab(t.key)}
                    className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium transition-all bg-transparent border-none cursor-pointer text-left"
                    style={{
                      color: tab === t.key ? '#60a5fa' : '#94a3b8',
                      background: tab === t.key ? 'rgba(59,130,246,0.1)' : 'transparent',
                      borderLeft: tab === t.key ? '3px solid #3b82f6' : '3px solid transparent',
                    }}>
                    <span>{t.icon}</span>{t.label}
                  </button>
                ))}
                <div style={{ borderTop: '1px solid rgba(59,130,246,0.1)' }} />
                <button onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-5 py-3.5 text-sm font-medium transition-all bg-transparent border-none cursor-pointer text-left"
                  style={{ color: '#f87171', borderLeft: '3px solid transparent' }}
                  onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(239,68,68,0.08)'; }}
                  onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; }}>
                  <span>🚪</span>{t('profile.logout')}
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="lg:col-span-3">

              {/* Profile tab */}
              {tab === 'profile' && (
                <div className="rounded-2xl p-6 sm:p-8" style={cardStyle}>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">{t('profile.personal_info')}</h2>
                  <form onSubmit={handleProfileSave} className="space-y-5 max-w-lg">
                    <div>
                      <label className="block text-sm font-medium mb-2" style={{ color: '#94a3b8' }}>{t('profile.avatar')}</label>
                      <ImageUploader
                        type="student-avatar"
                        currentImage={profileForm.avatar}
                        onUpload={(url) => setProfileForm(f => ({ ...f, avatar: url }))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#94a3b8' }}>{t('enroll.full_name')}</label>
                      <input type="text" value={profileForm.fullName} required
                        onChange={e => setProfileForm(f => ({ ...f, fullName: e.target.value }))}
                        className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#94a3b8' }}>{t('enroll.email')}</label>
                      <input type="email" value={student.email} disabled
                        className={inputCls} style={{ ...inputStyle, opacity: 0.5, cursor: 'not-allowed' }} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#94a3b8' }}>{t('enroll.phone')}</label>
                      <input type="tel" placeholder="0912 345 678" value={profileForm.phone}
                        onChange={e => setProfileForm(f => ({ ...f, phone: e.target.value }))}
                        className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#94a3b8' }}>{t('profile.bio')}</label>
                      <textarea rows={3} placeholder={t('profile.bio_placeholder')} value={profileForm.bio}
                        onChange={e => setProfileForm(f => ({ ...f, bio: e.target.value }))}
                        className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all resize-y"
                        style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                    </div>
                    {profileMsg && <Alert msg={profileMsg} />}
                    <button type="submit" disabled={profileLoading} className="btn btn-primary px-8">
                      {profileLoading ? t('profile.saving') : t('profile.save_changes')}
                    </button>
                  </form>
                </div>
              )}

              {/* Courses tab */}
              {tab === 'courses' && (
                <div className="rounded-2xl p-6 sm:p-8" style={cardStyle}>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">📚 {t('profile.tab_courses')}</h2>
                  {student.enrolledCourses && student.enrolledCourses.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {student.enrolledCourses.map((c: any) => (
                        <Link key={c._id} to={`/courses/${c.slug}`}
                          className="flex items-center gap-4 p-4 rounded-xl no-underline transition-all duration-200"
                          style={{ background: 'rgba(30,41,59,0.6)', border: '1px solid rgba(59,130,246,0.12)' }}
                          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.border = '1px solid rgba(59,130,246,0.4)'; (e.currentTarget as HTMLElement).style.background = 'rgba(59,130,246,0.08)'; }}
                          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.border = '1px solid rgba(59,130,246,0.12)'; (e.currentTarget as HTMLElement).style.background = 'rgba(30,41,59,0.6)'; }}>
                          <div className="w-14 h-14 rounded-xl flex-shrink-0 overflow-hidden flex items-center justify-center text-2xl"
                            style={{ background: 'rgba(59,130,246,0.15)' }}>
                            {c.thumbnail ? <img src={getImageUrl(c.thumbnail)} alt={c.title} className="w-full h-full object-cover" /> : '📚'}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-semibold truncate text-slate-900 dark:text-white">{c.title}</div>
                            <div className="text-xs mt-1 flex items-center gap-1" style={{ color: '#60a5fa' }}>{t('profile.continue_learning')}</div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16">
                      <div className="text-5xl mb-4">📭</div>
                      <p className="mb-6 text-sm" style={{ color: '#64748b' }}>{t('profile.no_courses')}</p>
                      <Link to="/#courses" className="btn btn-primary">{t('profile.explore_courses')}</Link>
                    </div>
                  )}
                </div>
              )}

              {/* Messages tab */}
              {tab === 'messages' && (
                <div className="rounded-2xl overflow-hidden" style={cardStyle}>
                  <div className="px-6 py-4" style={{ borderBottom: '1px solid rgba(59,130,246,0.15)' }}>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 m-0">{t('profile.chat_admin')}</h2>
                    <p className="text-xs mt-1 m-0" style={{ color: '#64748b' }}>{t('profile.chat_subtitle')}</p>
                  </div>

                  <div className="overscroll-contain" style={{ minHeight: 280, maxHeight: 'min(calc(100vh - 400px), 480px)', overflowY: 'auto', padding: '20px 20px 8px', background: 'rgba(2,8,23,0.3)' }}>
                    {msgsLoading ? (
                      <div className="text-center py-12" style={{ color: '#64748b' }}>{t('profile.loading')}</div>
                    ) : myMessages.length === 0 ? (
                      <div className="text-center py-12">
                        <div className="text-4xl mb-3">💬</div>
                        <p style={{ color: '#64748b', fontSize: 14 }}>{t('profile.no_messages')}</p>
                      </div>
                    ) : (
                      [...myMessages].reverse().map((msg: any) => (
                        <div key={msg._id} className="mb-5">
                          {/* User bubble */}
                          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 8 }}>
                            <div style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 12 }}>
                              {student.fullName[0]?.toUpperCase()}
                            </div>
                            <div style={{ maxWidth: '75%' }}>
                              <div style={{ fontSize: 11, color: '#64748b', marginBottom: 3 }}>
                                {t('profile.you')} · {new Date(msg.createdAt).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
                              </div>
                              <div style={{ padding: '10px 14px', borderRadius: '4px 16px 16px 16px', background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(148,163,184,0.15)', color: '#e2e8f0', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                {msg.message}
                              </div>
                            </div>
                          </div>
                          {/* Admin reply bubble */}
                          {msg.adminReply && (
                            <div style={{ display: 'flex', flexDirection: 'row-reverse', alignItems: 'flex-end', gap: 8 }}>
                              <div style={{ width: 30, height: 30, borderRadius: '50%', flexShrink: 0, background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 12 }}>A</div>
                              <div style={{ maxWidth: '75%' }}>
                                <div style={{ fontSize: 11, color: '#64748b', marginBottom: 3, textAlign: 'right' }}>
                                  {t('profile.admin')} · {new Date(msg.repliedAt).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US')}
                                </div>
                                <div style={{ padding: '10px 14px', borderRadius: '16px 4px 16px 16px', background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(29,78,216,0.15))', border: '1px solid rgba(59,130,246,0.3)', color: '#e2e8f0', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                  {msg.adminReply}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                    <div ref={chatEndRef} />
                  </div>

                  <div style={{ borderTop: '1px solid rgba(59,130,246,0.15)' }}>
                    <form onSubmit={handleSendMessage} className="p-4">
                      {msgSentOk && (
                        <div className="mb-3 px-3 py-2 rounded-lg text-sm" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399' }}>{msgSentOk}</div>
                      )}
                      {msgError && (
                        <div className="mb-3 px-3 py-2 rounded-lg text-sm" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>{msgError}</div>
                      )}
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
                        <textarea rows={2} placeholder={t('profile.enter_message_placeholder')} value={newMsg}
                          onChange={e => { setNewMsg(e.target.value); setMsgSentOk(''); setMsgError(''); }}
                          onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSendMessage(e as any); }}
                          className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all resize-none"
                          style={{ flex: 1, background: 'rgba(30,41,59,0.8)', border: '1px solid rgba(59,130,246,0.2)', color: '#e2e8f0' }}
                          onFocus={onFocus} onBlur={onBlur} />
                        <button type="submit" disabled={sendingMsg || !newMsg.trim()}
                          className="btn btn-primary px-5 py-3 flex-shrink-0" style={{ borderRadius: 12 }}>
                          {sendingMsg ? '...' : '➤'}
                        </button>
                      </div>
                      <p className="text-xs mt-2 m-0" style={{ color: '#475569' }}>{t('profile.ctrl_enter_note')}</p>
                    </form>
                  </div>
                </div>
              )}

              {/* Password tab */}
              {tab === 'password' && (
                <div className="rounded-2xl p-8" style={cardStyle}>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">{t('profile.change_password')}</h2>
                  <form onSubmit={handlePasswordChange} className="space-y-5 max-w-lg">
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#94a3b8' }}>{t('profile.current_password')}</label>
                      <input type="password" value={pwForm.currentPassword} required
                        onChange={e => setPwForm(f => ({ ...f, currentPassword: e.target.value }))}
                        className={inputCls} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#94a3b8' }}>{t('profile.new_password')}</label>
                      <div className="relative">
                        <input type={showPw ? 'text' : 'password'} placeholder={t('register.password_placeholder')}
                          value={pwForm.newPassword} required
                          onChange={e => setPwForm(f => ({ ...f, newPassword: e.target.value }))}
                          className={`${inputCls} pr-12`} style={inputStyle} onFocus={onFocus} onBlur={onBlur} />
                        <button type="button" onClick={() => setShowPw(!showPw)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base"
                          style={{ color: '#475569' }}>
                          {showPw ? '🙈' : '👁'}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1.5" style={{ color: '#94a3b8' }}>{t('profile.confirm_new_password')}</label>
                      <input type="password" value={pwForm.confirm} required
                        onChange={e => setPwForm(f => ({ ...f, confirm: e.target.value }))}
                        className={inputCls}
                        style={{ ...inputStyle, borderColor: pwForm.confirm && pwForm.confirm !== pwForm.newPassword ? 'rgba(239,68,68,0.6)' : 'rgba(59,130,246,0.2)' }}
                        onFocus={onFocus} onBlur={onBlur} />
                    </div>
                    {pwError && <Alert msg={pwError} />}
                    {pwMsg   && <Alert msg={pwMsg} />}
                    <button type="submit" disabled={pwLoading} className="btn btn-primary px-8">
                      {pwLoading ? t('profile.changing') : t('profile.submit_change_password', 'Đổi mật khẩu')}
                    </button>
                  </form>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProfilePage;
