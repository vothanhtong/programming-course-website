import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageShell from '../../components/layout/PageShell/PageShell';

const AboutPage: React.FC = () => {
  const { i18n } = useTranslation();
  const en = i18n.language?.startsWith('en');

  const stats = en
    ? [['10,000+', 'Students'], ['50+', 'Courses'], ['4.8/5', 'Average rating'], ['85%', 'Find jobs within 6 months']]
    : [['10.000+', 'Học viên'], ['50+', 'Khóa học'], ['4.8/5', 'Đánh giá trung bình'], ['85%', 'Có việc trong 6 tháng']];

  const values = en
    ? [
        ['🎯', 'Practical first', 'Every course is built around real projects you can put in your portfolio.'],
        ['👨‍🏫', 'Experienced mentors', 'Instructors are working engineers who review code and answer questions.'],
        ['🧭', 'Clear roadmap', 'Step-by-step paths from zero to job-ready, with progress tracking and quizzes.'],
        ['🤝', 'Lifetime access', 'Pay once, learn forever — including future updates of the course.'],
      ]
    : [
        ['🎯', 'Thực chiến là trên hết', 'Mỗi khóa học xoay quanh dự án thực tế để bạn đưa vào portfolio.'],
        ['👨‍🏫', 'Giảng viên giàu kinh nghiệm', 'Giảng viên là kỹ sư đang đi làm, trực tiếp review code và giải đáp.'],
        ['🧭', 'Lộ trình rõ ràng', 'Lộ trình từng bước từ con số 0 đến đi làm, có theo dõi tiến độ và trắc nghiệm.'],
        ['🤝', 'Học trọn đời', 'Thanh toán một lần, học mãi mãi — bao gồm các bản cập nhật sau này.'],
      ];

  return (
    <PageShell title={en ? 'About us' : 'Về chúng tôi'}>
      <section className="text-center max-w-3xl mx-auto mb-14">
        <span className="tag tag-blue">{en ? 'Our story' : 'Câu chuyện của chúng tôi'}</span>
        <h1 className="text-3xl sm:text-5xl font-extrabold mt-4 mb-5 text-slate-900 dark:text-white leading-tight">
          {en ? 'Helping everyone learn to code — the practical way' : 'Giúp mọi người học lập trình — theo cách thực tế nhất'}
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
          {en
            ? 'We started as a small group of engineers mentoring friends who wanted to switch careers. Today we run a full online academy with structured courses, quizzes, certificates and 1-on-1 support.'
            : 'Chúng tôi bắt đầu từ một nhóm nhỏ kỹ sư kèm cặp bạn bè muốn chuyển ngành. Ngày nay là một học viện trực tuyến với khóa học bài bản, trắc nghiệm, chứng chỉ và hỗ trợ 1 kèm 1.'}
        </p>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-16">
        {stats.map(([value, label]) => (
          <div key={label} className="glass-card p-6 text-center">
            <div className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">{value}</div>
            <div className="text-sm text-slate-500 mt-1">{label}</div>
          </div>
        ))}
      </section>

      <section className="mb-16">
        <h2 className="section-title text-center">{en ? 'What we believe in' : 'Giá trị cốt lõi'}</h2>
        <div className="grid sm:grid-cols-2 gap-5 mt-8">
          {values.map(([icon, title, desc]) => (
            <div key={title} className="glass-card p-6 flex gap-4">
              <div className="text-3xl">{icon}</div>
              <div>
                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1">{title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-card p-8 sm:p-12 text-center bg-gradient-to-br from-blue-600 to-indigo-700 !border-none">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">{en ? 'Ready to start?' : 'Sẵn sàng bắt đầu?'}</h2>
        <p className="text-blue-100 mb-6">{en ? 'Try free lessons before you enroll.' : 'Học thử miễn phí trước khi đăng ký.'}</p>
        <Link to="/courses" className="btn bg-white text-blue-700 font-bold hover:-translate-y-0.5">{en ? 'Browse courses' : 'Xem khóa học'} →</Link>
      </section>
    </PageShell>
  );
};

export default AboutPage;
