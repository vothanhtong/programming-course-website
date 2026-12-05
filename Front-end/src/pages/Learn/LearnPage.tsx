import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { message } from 'antd';
import learningApi, { LearnResponse } from '../../api/learningApi';
import VideoPlayer from '../../components/ui/VideoPlayer/VideoPlayer';
import { ReviewForm } from '../../components/ui/Reviews/Reviews';
import QuizTab from '../../components/ui/Quiz/QuizTab';
import Logo from '../../components/layout/Navbar/Logo';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../contexts/ThemeContext';
import NotFoundPage from '../NotFound/NotFoundPage';

type Tab = 'overview' | 'resources' | 'quizzes' | 'review';

const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}p` : ''}` : `${m}p`);

const LearnPage: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const { student, loading: authLoading } = useAuthStore();

  const [data, setData]         = useState<LearnResponse | null>(null);
  const [loading, setLoading]   = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [completed, setCompleted] = useState<Set<string>>(new Set());
  const [percent, setPercent]   = useState(0);
  const [courseDone, setCourseDone] = useState(false);
  const [saving, setSaving]     = useState(false);
  const [tab, setTab]           = useState<Tab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await learningApi.getLearnContent(slug);
      setData(res);
      setCompleted(new Set(res.progress?.completedLessonIds || []));
      setPercent(res.progress?.progressPercentage || 0);
      setCourseDone(!!res.progress?.isCompleted);
      document.title = `${res.course.title} | Học tập`;
    } catch {
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  // Chờ xác thực xong để gửi kèm token (nếu có)
  useEffect(() => {
    if (authLoading) return;
    setLoading(true);
    load();
  }, [authLoading, student?.id, load, i18n.language]);

  const lessons = data?.lessons || [];
  const currentId = params.get('lesson');
  const current = useMemo(() => {
    if (!lessons.length) return null;
    const byId = lessons.find(l => l._id === currentId);
    if (byId) return byId;
    // Mặc định: bài đầu tiên chưa hoàn thành mà được phép xem
    return lessons.find(l => !l.locked && !completed.has(l._id)) || lessons.find(l => !l.locked) || lessons[0];
  }, [lessons, currentId, completed]);

  const idx = current ? lessons.findIndex(l => l._id === current._id) : -1;
  const prev = idx > 0 ? lessons[idx - 1] : null;
  const next = idx >= 0 && idx < lessons.length - 1 ? lessons[idx + 1] : null;

  const goTo = (id: string) => {
    setParams({ lesson: id }, { replace: false });
    setSidebarOpen(false);
    setTab('overview');
    window.scrollTo({ top: 0 });
  };

  const setLessonCompleted = async (lessonId: string, value: boolean, auto = false) => {
    if (!data?.isEnrolled || saving) return;
    if (value === completed.has(lessonId)) return;
    setSaving(true);
    try {
      const res = await learningApi.updateLessonProgress(data.course._id, lessonId, value);
      setCompleted(prevSet => {
        const s = new Set(prevSet);
        if (value) s.add(lessonId); else s.delete(lessonId);
        return s;
      });
      setPercent(res.progress.progressPercentage);
      if (res.progress.isCompleted && !courseDone) {
        setCourseDone(true);
        message.success(t('learn.course_completed', '🎉 Chúc mừng! Bạn đã hoàn thành khóa học.'));
      } else if (value && !auto) {
        message.success(t('learn.marked', 'Đã đánh dấu hoàn thành'));
      }
    } catch (err: any) {
      message.error(err?.message || t('common.error', 'Có lỗi xảy ra'));
    } finally {
      setSaving(false);
    }
  };

  const isDark = theme === 'dark';

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#020817]">
        <div className="w-11 h-11 premium-spinner" />
      </div>
    );
  }
  if (notFound || !data) return <NotFoundPage />;

  const { course, isEnrolled } = data;
  const certificateCode = data.progress?._id;

  const Curriculum = (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <div className="text-sm font-bold text-slate-900 dark:text-white mb-2">{t('learn.curriculum', 'Nội dung khóa học')}</div>
        {isEnrolled ? (
          <>
            <div className="flex justify-between text-xs text-slate-500 mb-1">
              <span>{completed.size}/{lessons.length} {t('courses.lessons', 'bài học')}</span>
              <span className="font-bold text-blue-500">{percent}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
              <div className={`h-full transition-all duration-500 ${courseDone ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${percent}%` }} />
            </div>
          </>
        ) : (
          <p className="text-xs text-slate-500">{t('learn.preview_mode', 'Bạn đang xem thử. Đăng ký để mở khóa toàn bộ bài học.')}</p>
        )}
      </div>
      <ol className="list-none overflow-y-auto flex-1">
        {lessons.map((l, i) => {
          const active = current?._id === l._id;
          const done = completed.has(l._id);
          return (
            <li key={l._id}>
              <button
                onClick={() => goTo(l._id)}
                className={`w-full text-left flex items-start gap-3 px-4 py-3 border-none cursor-pointer transition-colors ${active
                  ? 'bg-blue-50 dark:bg-blue-950/40'
                  : 'bg-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50'}`}
                aria-current={active ? 'true' : undefined}
              >
                <span
                  role={isEnrolled && !l.locked ? 'checkbox' : undefined}
                  aria-checked={isEnrolled ? done : undefined}
                  onClick={e => { if (isEnrolled && !l.locked) { e.stopPropagation(); setLessonCompleted(l._id, !done); } }}
                  className={`mt-0.5 w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-[11px] font-bold border ${done
                    ? 'bg-emerald-500 border-emerald-500 text-white'
                    : l.locked ? 'border-slate-300 dark:border-slate-700 text-slate-400' : 'border-slate-300 dark:border-slate-600 text-slate-400'}`}
                >
                  {done ? '✓' : l.locked ? '🔒' : ''}
                </span>
                <span className="flex-1 min-w-0">
                  <span className={`block text-sm leading-snug ${active ? 'font-semibold text-blue-700 dark:text-blue-300' : 'text-slate-700 dark:text-slate-300'}`}>
                    {i + 1}. {l.title}
                  </span>
                  <span className="text-xs text-slate-400 flex gap-2 mt-0.5">
                    <span>▶ {fmtMinutes(l.duration)}</span>
                    {l.isFree && !isEnrolled && <span className="text-emerald-500 font-semibold">{t('learn.free_preview', 'Học thử')}</span>}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );

  const tabBtn = (key: Tab, label: string) => (
    <button
      key={key}
      onClick={() => setTab(key)}
      className={`px-4 py-3 text-sm font-semibold border-b-2 bg-transparent cursor-pointer whitespace-nowrap ${tab === key
        ? 'border-blue-500 text-blue-600 dark:text-blue-400'
        : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'}`}
    >{label}</button>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#020817] dark:text-slate-200">
      {/* Top bar */}
      <header className="sticky top-0 z-40 h-14 flex items-center gap-3 px-3 sm:px-5 border-b bg-white/95 border-slate-200 dark:bg-[#090f1d]/95 dark:border-slate-800 backdrop-blur">
        <Link to="/" className="hidden sm:block flex-shrink-0"><Logo variant={isDark ? 'light' : 'dark'} size="sm" /></Link>
        <div className="hidden sm:block w-px h-6 bg-slate-200 dark:bg-slate-700" />
        <button onClick={() => navigate(`/courses/${course.slug}`)} className="bg-transparent border-none cursor-pointer text-slate-500 hover:text-blue-500 text-lg" aria-label={t('learn.back', 'Quay lại')}>←</button>
        <h1 className="flex-1 min-w-0 truncate text-sm sm:text-base font-bold">{course.title}</h1>
        {isEnrolled && (
          <span className="hidden md:inline text-xs font-semibold text-slate-500">{t('learn.progress', 'Tiến độ')}: <span className="text-blue-500">{percent}%</span></span>
        )}
        {courseDone && certificateCode && (
          <Link to={`/certificate/${certificateCode}`} className="btn btn-gold !px-3 !py-1.5 !text-xs">🎓 <span className="hidden sm:inline">{t('learn.certificate', 'Chứng chỉ')}</span></Link>
        )}
        <button onClick={() => setSidebarOpen(true)} className="lg:hidden btn btn-outline !px-3 !py-1.5 !text-xs">☰ {t('learn.lessons', 'Bài học')}</button>
      </header>

      <div className="flex-1 flex">
        {/* Main */}
        <main className="flex-1 min-w-0 lg:p-6">
          {current && (
            <>
              {current.locked ? (
                <div className="relative w-full aspect-video bg-gradient-to-br from-slate-900 to-blue-950 lg:rounded-2xl flex flex-col items-center justify-center text-center p-6 text-white">
                  <div className="text-5xl mb-3">🔒</div>
                  <p className="text-lg font-bold mb-1">{t('learn.locked_title', 'Bài học này dành cho học viên đã đăng ký')}</p>
                  <p className="text-sm text-slate-300 mb-5">{student ? t('learn.locked_desc', 'Đăng ký khóa học để mở khóa toàn bộ nội dung.') : t('learn.locked_login', 'Đăng nhập hoặc đăng ký khóa học để tiếp tục.')}</p>
                  <div className="flex gap-3 flex-wrap justify-center">
                    <Link to={`/courses/${course.slug}`} className="btn btn-primary">{t('courses.enroll_now', 'Đăng ký ngay')}</Link>
                    {!student && <Link to={`/login?redirect=${encodeURIComponent(`/learn/${course.slug}`)}`} className="btn btn-outline-light !text-white !border-white/30">{t('nav.login', 'Đăng nhập')}</Link>}
                  </div>
                </div>
              ) : (
                <VideoPlayer
                  url={current.videoUrl}
                  title={current.title}
                  onEnded={() => setLessonCompleted(current._id, true, true)}
                />
              )}

              <div className="px-4 lg:px-0 mt-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                  <div>
                    <div className="text-xs text-slate-500 mb-1">{t('learn.lesson_n', 'Bài {{n}}/{{total}}', { n: idx + 1, total: lessons.length })} · {fmtMinutes(current.duration)}</div>
                    <h2 className="text-xl sm:text-2xl font-extrabold">{current.title}</h2>
                  </div>
                  {isEnrolled && !current.locked && (
                    <button
                      onClick={() => setLessonCompleted(current._id, !completed.has(current._id))}
                      disabled={saving}
                      className={`btn flex-shrink-0 ${completed.has(current._id) ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-300 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800' : 'btn-primary'}`}
                    >
                      {completed.has(current._id) ? `✓ ${t('learn.completed', 'Đã hoàn thành')}` : t('learn.mark_complete', 'Đánh dấu hoàn thành')}
                    </button>
                  )}
                </div>

                <div className="flex justify-between gap-3 mt-5">
                  <button disabled={!prev} onClick={() => prev && goTo(prev._id)} className="btn btn-outline-light disabled:opacity-40 disabled:cursor-not-allowed">‹ {t('learn.prev', 'Bài trước')}</button>
                  <button
                    disabled={!next}
                    onClick={async () => {
                      if (!next) return;
                      if (isEnrolled && current && !current.locked) await setLessonCompleted(current._id, true, true);
                      goTo(next._id);
                    }}
                    className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
                  >{t('learn.next', 'Bài tiếp')} ›</button>
                </div>

                {courseDone && certificateCode && (
                  <div className="mt-6 rounded-2xl p-5 border border-amber-300/50 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-950/30 dark:to-yellow-950/10 dark:border-amber-800/40 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                    <div>
                      <div className="font-bold text-amber-800 dark:text-amber-300">🎉 {t('learn.done_title', 'Bạn đã hoàn thành khóa học!')}</div>
                      <div className="text-sm text-amber-700/80 dark:text-amber-200/70">{t('learn.done_desc', 'Nhận chứng chỉ và chia sẻ thành tích của bạn.')}</div>
                    </div>
                    <Link to={`/certificate/${certificateCode}`} className="btn btn-gold">🎓 {t('learn.view_certificate', 'Xem chứng chỉ')}</Link>
                  </div>
                )}

                {/* Tabs */}
                <div className="mt-8 border-b border-slate-200 dark:border-slate-800 flex overflow-x-auto">
                  {tabBtn('overview', t('learn.tab_overview', 'Nội dung bài'))}
                  {tabBtn('resources', `${t('learn.tab_resources', 'Tài liệu')} (${current.resources?.length || 0})`)}
                  {tabBtn('quizzes', t('courseDetail.quizzes', 'Trắc nghiệm'))}
                  {isEnrolled && tabBtn('review', t('learn.tab_review', 'Đánh giá khóa học'))}
                </div>

                <div className="py-6 max-w-3xl">
                  {tab === 'overview' && (
                    current.description
                      ? <p className="whitespace-pre-line leading-relaxed text-slate-600 dark:text-slate-300">{current.description}</p>
                      : <p className="text-sm text-slate-500">{t('learn.no_description', 'Bài học chưa có mô tả.')}</p>
                  )}
                  {tab === 'resources' && (
                    current.resources?.length ? (
                      <ul className="list-none space-y-2">
                        {current.resources.map((r, i) => (
                          <li key={i}>
                            <a href={r.url} target="_blank" rel="noopener noreferrer" className="glass-card px-4 py-3 flex items-center gap-3 hover:border-blue-400 transition-colors">
                              <span className="text-xl">{r.type === 'pdf' ? '📄' : r.type === 'zip' ? '🗜️' : '🔗'}</span>
                              <span className="font-medium text-blue-600 dark:text-blue-400">{r.name || r.url}</span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : <p className="text-sm text-slate-500">{t('learn.no_resources', 'Bài học không có tài liệu đính kèm.')}</p>
                  )}
                  {tab === 'quizzes' && <QuizTab courseId={course._id} />}
                  {tab === 'review' && isEnrolled && <ReviewForm courseId={course._id} existing={data.myReview} />}
                </div>
              </div>
            </>
          )}
          {!current && (
            <div className="text-center py-24 text-slate-500">{t('learn.no_lessons', 'Khóa học chưa có bài học nào.')}</div>
          )}
        </main>

        {/* Sidebar desktop */}
        <aside className="hidden lg:block w-[340px] flex-shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090f1d] sticky top-14 h-[calc(100vh-3.5rem)]">
          {Curriculum}
        </aside>

        {/* Sidebar mobile (drawer) */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
            <div className="relative w-[85%] max-w-sm h-full bg-white dark:bg-[#090f1d] shadow-2xl">
              <button onClick={() => setSidebarOpen(false)} className="absolute top-3 right-3 bg-transparent border-none text-xl cursor-pointer text-slate-500" aria-label="Close">✕</button>
              {Curriculum}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LearnPage;
