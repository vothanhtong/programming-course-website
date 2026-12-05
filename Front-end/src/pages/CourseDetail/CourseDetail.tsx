import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import courseApi from '../../api/courseApi';
import type { Course, Lesson, Review } from '../../types';
import EnrollModal from '../../components/ui/EnrollModal/EnrollModal';
import CourseDetailSkeleton from '../../components/common/Skeleton/CourseDetailSkeleton';
import NotFoundPage from '../NotFound/NotFoundPage';
import Navbar from '../../components/layout/Navbar/Navbar';
import Footer from '../../components/layout/Footer/Footer';
import QuizTab from '../../components/ui/Quiz/QuizTab';
import { useTheme } from '../../contexts/ThemeContext';
import { getImageUrl } from '../../utils';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../store/useAuthStore';
import WishlistButton from '../../components/ui/WishlistButton/WishlistButton';
import { ReviewForm, ReviewList } from '../../components/ui/Reviews/Reviews';

const levelColorDark: Record<string, string> = {
  beginner: 'bg-green-950/40 text-green-400 border border-green-800/30',
  intermediate: 'bg-blue-950/40 text-blue-400 border border-blue-800/30',
  advanced: 'bg-red-950/40 text-red-400 border border-red-800/30',
};

const levelColorLight: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700 border border-green-200',
  intermediate: 'bg-blue-100 text-blue-700 border border-blue-200',
  advanced: 'bg-red-100 text-red-700 border border-red-200',
};

const StarRating: React.FC<{ rating: number; size?: 'sm' | 'md' }> = ({ rating, size = 'md' }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(i => (
      <span key={i} className={`${size === 'sm' ? 'text-sm' : 'text-base'} ${i <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-200'}`}>★</span>
    ))}
  </div>
);

const CourseDetail: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [course, setCourse]   = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [enrollOpen, setEnrollOpen] = useState(false);
  const [activeTab, setActiveTab]   = useState<'overview' | 'lessons' | 'quizzes' | 'reviews'>('overview');
  const { student, isEnrolled: ownsCourse } = useAuthStore();
  const [expandedLessons, setExpandedLessons] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    courseApi.getCourseDetail(slug)
      .then(res => {
        setCourse(res.course);
        setLessons(res.lessons);
        setReviews(res.reviews);
        document.title = `${res.course.title} | Khóa Học Lập Trình`;
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug, i18n.language]);

  const { theme } = useTheme();
  const isDark = theme === 'dark';

  if (loading) return (
    <>
      <Navbar />
      <CourseDetailSkeleton />
      <Footer />
    </>
  );

  if (notFound) return (
    <>
      <Navbar />
      <NotFoundPage />
      <Footer />
    </>
  );

  if (!course) return null;

  const price    = course.salePrice != null ? course.salePrice : course.price;
  const category = typeof course.category === 'object' ? course.category : null;
  const displayedLessons = expandedLessons ? lessons : lessons.slice(0, 5);
  const totalDuration    = lessons.reduce((s, l) => s + l.duration, 0);
  const lcMap = isDark ? levelColorDark : levelColorLight;
  const enrolled = !!student && ownsCourse(course._id);
  const firstFree = lessons.find(l => l.isFree);
  const goLearn = (lessonId?: string) => navigate(`/learn/${course.slug}${lessonId ? `?lesson=${lessonId}` : ''}`);
  const instructorName = typeof course.instructor?.name === 'string' ? course.instructor.name : '';
  const lcClass = lcMap[course.level];

  const levelMap: Record<string, string> = {
    beginner: t('courses.level.beginner', 'Cơ bản'),
    intermediate: t('courses.level.intermediate', 'Trung cấp'),
    advanced: t('courses.level.advanced', 'Nâng cao'),
  };

  const formatDuration = (minutes: number): string => {
    if (minutes < 60) return `${minutes} ${t('courses.duration.minutes', 'phút')}`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}p` : `${h} ${t('courses.duration.hours', 'giờ')}`;
  };

  return (
    <div className={`page-transition min-h-screen flex flex-col w-full transition-colors duration-200 ${isDark ? 'bg-[#020817] text-[#e2e8f0]' : 'bg-[#f8fafc] text-[#0f172a]'}`}>
      <Navbar />
      <main className="flex-grow w-full pt-16 overflow-x-hidden lg:pb-0 pb-20 relative">
        <div className={`py-12 border-b relative overflow-hidden transition-colors duration-200 ${isDark ? 'bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white border-[rgba(59,130,246,0.15)]' : 'bg-gradient-to-br from-slate-100 via-white to-slate-50 text-slate-900 border-slate-200'}`}>
          {/* Tech grid pattern */}
          <div className="absolute inset-0 pointer-events-none" style={{
            backgroundImage: isDark 
              ? 'linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)'
              : 'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
            opacity: isDark ? 0.3 : 0.15,
          }} />
          <div className="container relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
               <div className="lg:col-span-2">
                 <div className={`flex items-center gap-2 text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>
                   <button onClick={() => navigate('/')} className={`transition-colors bg-transparent border-none cursor-pointer ${isDark ? 'text-gray-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'}`}>{t('nav.home', 'Trang chủ')}</button>
                   <span>/</span>
                   {category && (
                     <span className={isDark ? 'text-gray-400' : 'text-slate-500'}>
                       {t(`categories.${(category as any).slug}`, (category as any).name) as string}
                     </span>
                   )}
                   {category && <span>/</span>}
                   <span className={`truncate ${isDark ? 'text-white' : 'text-slate-800'}`}>{course.title}</span>
                 </div>
                 
                 {/* Mobile Course Thumbnail */}
                 <div className="lg:hidden h-48 w-full rounded-2xl overflow-hidden mb-6 relative" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a5f)' }}>
                   {course.thumbnail ? (
                     <img
                       src={getImageUrl(course.thumbnail)}
                       alt={course.title}
                       className="w-full h-full object-cover"
                     />
                   ) : (
                     <div className="w-full h-full flex items-center justify-center text-5xl font-extrabold text-slate-500/20">
                       {'</>'}
                     </div>
                   )}
                 </div>

                 <div className="flex flex-wrap gap-2 mb-4">
                   <span className={`px-3 py-1 rounded-full text-xs font-semibold ${lcClass}`}>{levelMap[course.level]}</span>
                   {course.isFree && <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${isDark ? 'bg-green-950/40 text-green-400 border-green-800/30' : 'bg-green-100 text-green-700 border-green-200'}`}>{t('courses.free', 'Miễn phí')}</span>}
                   {course.isFeatured && <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${isDark ? 'bg-[rgba(201,168,76,0.12)] text-[#F5D485] border-[rgba(201,168,76,0.25)]' : 'bg-amber-100 text-amber-800 border-amber-200'}`}>{t('courses.featured_badge', '⭐ Nổi bật')}</span>}
                 </div>
                 <h1 className="text-3xl font-extrabold mb-4 leading-tight">{course.title}</h1>
                 <p className={`text-base leading-relaxed mb-6 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>{course.shortDescription}</p>
                 <div className={`flex flex-wrap items-center gap-5 text-sm mb-6 ${isDark ? 'text-gray-300' : 'text-slate-600'}`}>
                   <div className="flex items-center gap-1.5">
                     <StarRating rating={course.rating} size="sm" />
                     <span className="text-yellow-400 font-semibold">{course.rating.toFixed(1)}</span>
                     <span>({course.ratingCount} {t('courses.reviews', 'đánh giá')})</span>
                   </div>
                   <span>👥 {course.enrollmentCount.toLocaleString()} {t('courses.students', 'học viên')}</span>
                   <span>📚 {course.totalLessons} {t('courses.lessons', 'bài học')}</span>
                   {totalDuration > 0 && <span>⏱ {formatDuration(totalDuration)}</span>}
                 </div>
               </div>
               <div className="hidden lg:block">
                 <div className={`rounded-2xl overflow-hidden border backdrop-blur-md transition-all duration-200 ${isDark ? 'bg-[rgba(15,23,42,0.75)] border-[rgba(59,130,246,0.18)] shadow-[0_4px_24px_rgba(0,0,0,0.4)]' : 'bg-white border-slate-200 shadow-[0_4px_20px_rgba(0,0,0,0.05)]'}`}>
                   {/* Desktop Course Thumbnail */}
                   <div className="h-44 w-full overflow-hidden relative" style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a5f)' }}>
                     {course.thumbnail ? (
                       <img
                         src={getImageUrl(course.thumbnail)}
                         alt={course.title}
                         className="w-full h-full object-cover"
                       />
                     ) : (
                       <div className="w-full h-full flex items-center justify-center text-4xl font-extrabold text-slate-500/20">
                         {'</>'}
                       </div>
                     )}
                   </div>
                   <div className="p-6">
                     <div className={`text-3xl font-extrabold mb-4 ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                       {course.isFree ? <span className={isDark ? 'text-green-400' : 'text-green-600'}>{t('courses.free', 'Miễn phí')}</span> : `${price.toLocaleString('vi-VN')}đ`}
                     </div>
                     {enrolled ? (
                       <button onClick={() => goLearn()} className="btn btn-primary w-full mb-3 py-3 text-base font-semibold">▶ {t('courseDetail.go_learn', 'Vào học ngay')}</button>
                     ) : (
                       <>
                         <button onClick={() => setEnrollOpen(true)} className="btn btn-primary w-full mb-3 py-3 text-base font-semibold">{t('courses.enroll_now', 'Đăng ký ngay')}</button>
                         {firstFree && (
                           <button onClick={() => goLearn(firstFree._id)} className="btn btn-outline w-full mb-3">👀 {t('courseDetail.free_preview', 'Học thử miễn phí')}</button>
                         )}
                       </>
                     )}
                     <WishlistButton courseId={course._id} variant="full" />
                     <ul className={`mt-5 space-y-2 text-sm list-none ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                       <li>📚 {course.totalLessons} {t('courses.lessons', 'bài học')}</li>
                       {totalDuration > 0 && <li>⏱ {formatDuration(totalDuration)}</li>}
                       <li>♾️ {t('courseDetail.lifetime', 'Truy cập trọn đời')}</li>
                       <li>🎓 {t('courseDetail.certificate', 'Chứng chỉ hoàn thành')}</li>
                     </ul>
                   </div>
                 </div>
               </div>
            </div>
          </div>
        </div>

        {/* Mobile sticky enroll bar — visible only below lg */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-4 py-3 flex items-center justify-between gap-4"
          style={{
            background: isDark ? 'rgba(9,15,29,0.97)' : 'rgba(255,255,255,0.97)',
            borderTop: isDark ? '1px solid rgba(59,130,246,0.2)' : '1px solid rgba(226,232,240,0.8)',
            backdropFilter: 'blur(12px)'
          }}>
          <div className={`text-xl font-extrabold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
            {course.isFree ? <span className={isDark ? 'text-green-400' : 'text-green-600'}>{t('courses.free', 'Miễn phí')}</span> : `${price.toLocaleString('vi-VN')}đ`}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <WishlistButton courseId={course._id} />
            {enrolled
              ? <button onClick={() => goLearn()} className="btn btn-primary px-6 py-2.5 text-sm">▶ {t('courseDetail.go_learn', 'Vào học ngay')}</button>
              : <button onClick={() => setEnrollOpen(true)} className="btn btn-primary px-6 py-2.5 text-sm">{t('courses.enroll_now', 'Đăng ký ngay')}</button>}
          </div>
        </div>

        <div className={`border-b sticky top-16 z-30 transition-colors ${isDark ? 'border-[rgba(59,130,246,0.15)] bg-slate-900/90 backdrop-blur-md' : 'border-slate-200 bg-white/90 backdrop-blur-md'}`}>
          <div className="container">
            <div className="flex gap-0 overflow-x-auto">
              {(['overview', 'lessons', 'quizzes', 'reviews'] as const).map(tab => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 sm:px-6 py-4 text-sm font-semibold border-b-2 transition-all bg-transparent cursor-pointer whitespace-nowrap ${
                    activeTab === tab 
                      ? isDark ? 'border-blue-500 text-blue-400' : 'border-blue-600 text-blue-600' 
                      : isDark ? 'border-transparent text-slate-400 hover:text-slate-200' : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}>
                  {tab === 'overview' ? t('courseDetail.overview', 'Tổng quan')
                    : tab === 'lessons' ? `${t('courseDetail.lessons', 'Bài học')} (${lessons.length})`
                    : tab === 'quizzes' ? t('courseDetail.quizzes', 'Trắc nghiệm')
                    : `${t('courseDetail.reviews', 'Đánh giá')} (${course.ratingCount})`}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="container py-10">
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-3xl">
              {course.outcomes && course.outcomes.length > 0 && (
                <div className={`border rounded-2xl p-6 transition-colors ${isDark ? 'bg-[rgba(59,130,246,0.04)] border-[rgba(59,130,246,0.15)]' : 'bg-blue-50/50 border border-blue-100'}`}>
                  <h2 className={`text-lg font-bold mb-4 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{t('courseDetail.what_you_learn', '🎯 Bạn sẽ học được gì?')}</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {course.outcomes.map((o, i) => (
                      <div key={i} className={`flex items-start gap-2 text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                        <span className={`${isDark ? 'text-green-400' : 'text-green-600'} mt-0.5 flex-shrink-0`}>✓</span><span>{o}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {course.requirements && course.requirements.length > 0 && (
                <div>
                  <h2 className={`text-lg font-bold mb-3 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{t('courseDetail.requirements', '📋 Yêu cầu')}</h2>
                  <ul className={`list-disc pl-5 space-y-1 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                    {course.requirements.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
              )}
              {course.description && (
                <div>
                  <h2 className={`text-lg font-bold mb-3 ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{t('courseDetail.description', '📖 Mô tả khóa học')}</h2>
                  <p className={`leading-relaxed text-sm whitespace-pre-line ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{course.description}</p>
                </div>
              )}
              {instructorName && (
                <div className="glass-card p-5 flex gap-4 items-start">
                  <div className="w-14 h-14 rounded-full overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-xl font-bold flex items-center justify-center flex-shrink-0">
                    {course.instructor.avatar ? <img src={getImageUrl(course.instructor.avatar)} alt={instructorName} className="w-full h-full object-cover" /> : instructorName[0]}
                  </div>
                  <div>
                    <div className="text-xs uppercase tracking-wide text-slate-500">{t('courseDetail.instructor', 'Giảng viên')}</div>
                    <div className={`font-bold text-lg ${isDark ? 'text-white' : 'text-slate-900'}`}>{instructorName}</div>
                    {course.instructor.bio && <p className={`text-sm mt-1 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{course.instructor.bio}</p>}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'lessons' && (
            <div className="max-w-3xl">
              <div className={`border rounded-2xl overflow-hidden transition-colors ${isDark ? 'border-[rgba(59,130,246,0.15)] bg-[rgba(15,23,42,0.4)]' : 'border-slate-200 bg-white'}`}>
                {displayedLessons.map((lesson, i) => (
                  <div key={lesson._id}
                    role={lesson.isFree || enrolled ? 'button' : undefined}
                    tabIndex={lesson.isFree || enrolled ? 0 : undefined}
                    onClick={() => (lesson.isFree || enrolled) && goLearn(lesson._id)}
                    onKeyDown={e => e.key === 'Enter' && (lesson.isFree || enrolled) && goLearn(lesson._id)}
                    className={`flex items-center gap-4 px-5 py-4 ${lesson.isFree || enrolled ? 'cursor-pointer hover:bg-blue-500/5' : ''} ${i < displayedLessons.length - 1 ? isDark ? 'border-b border-[rgba(59,130,246,0.08)]' : 'border-b border-slate-100' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 border ${
                      lesson.isFree 
                        ? isDark ? 'bg-blue-950/60 text-blue-400 border-blue-800/30' : 'bg-blue-50 text-blue-600 border-blue-100' 
                        : isDark ? 'bg-slate-800/60 text-slate-500 border-slate-700/30' : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}>
                      {lesson.isFree || enrolled ? '▶' : '🔒'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-sm font-medium truncate ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>{lesson.order}. {lesson.title}</div>
                      {lesson.isFree && !enrolled && <div className="text-xs font-semibold text-emerald-500">{t('learn.free_preview', 'Học thử')}</div>}
                    </div>
                    <div className={`text-xs flex-shrink-0 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{formatDuration(lesson.duration)}</div>
                  </div>
                ))}
              </div>
              {lessons.length > 5 && (
                <button onClick={() => setExpandedLessons(!expandedLessons)}
                  className={`mt-4 w-full py-3 border rounded-xl text-sm font-semibold transition-all bg-transparent cursor-pointer ${
                    isDark 
                      ? 'border-[rgba(59,130,246,0.2)] text-slate-300 hover:border-blue-500 hover:text-blue-400' 
                      : 'border-slate-300 text-slate-600 hover:border-blue-600 hover:text-blue-600'
                  }`}>
                  {expandedLessons ? t('courseDetail.collapse', '▲ Thu gọn') : t('courseDetail.show_more', '▼ Xem thêm {{count}} bài học', { count: lessons.length - 5 })}
                </button>
              )}
            </div>
          )}

          {activeTab === 'quizzes' && (
            <QuizTab courseId={course._id} />
          )}

          {activeTab === 'reviews' && (
            <div className="grid lg:grid-cols-5 gap-8 max-w-5xl">
              <div className="lg:col-span-3">
                <ReviewList reviews={reviews} rating={course.rating} ratingCount={course.ratingCount} />
              </div>
              <div className="lg:col-span-2">
                {enrolled ? (
                  <ReviewForm courseId={course._id} />
                ) : (
                  <div className="glass-card p-5 text-sm text-slate-500">
                    {student
                      ? t('reviews.enroll_to_review', 'Đăng ký khóa học để có thể viết đánh giá.')
                      : t('reviews.login_to_review', 'Đăng nhập và đăng ký khóa học để viết đánh giá.')}
                  </div>
                )}
              </div>
            </div>
          )}


        </div>
      </main>
      <Footer />
      {enrollOpen && <EnrollModal open={enrollOpen} onClose={() => setEnrollOpen(false)} course={course} />}
    </div>
  );
};

export default CourseDetail;
