import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { message } from 'antd';
import learningApi, { Certificate } from '../../api/learningApi';
import PageShell from '../../components/layout/PageShell/PageShell';

const CertificatePage: React.FC = () => {
  const { code = '' } = useParams<{ code: string }>();
  const { t, i18n } = useTranslation();
  const [cert, setCert]       = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    setLoading(true);
    learningApi.getCertificate(code)
      .then(res => setCert(res.certificate))
      .catch((err: any) => setError(err?.message || t('certificate.not_found', 'Không tìm thấy chứng chỉ')))
      .finally(() => setLoading(false));
  }, [code, i18n.language, t]);

  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'vi-VN';
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      message.success(t('certificate.copied', 'Đã sao chép liên kết'));
    } catch {
      message.error(t('common.error', 'Có lỗi xảy ra'));
    }
  };

  return (
    <PageShell title={t('certificate.title', 'Chứng chỉ hoàn thành')}>
      {/* Ẩn mọi thứ trừ chứng chỉ khi in */}
      <style>{`@media print { nav, footer, .no-print, #floating-contact { display: none !important; } main { padding: 0 !important; } body { background: #fff !important; } .cert { box-shadow: none !important; } }`}</style>

      {loading && <div className="flex justify-center py-24"><div className="w-11 h-11 premium-spinner" /></div>}

      {!loading && error && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">📜</div>
          <h1 className="text-2xl font-bold mb-2 text-slate-900 dark:text-white">{t('certificate.invalid', 'Chứng chỉ không hợp lệ')}</h1>
          <p className="text-slate-500 mb-6">{error}</p>
          <Link to="/courses" className="btn btn-primary">{t('myCourses.explore', 'Khám phá khóa học')}</Link>
        </div>
      )}

      {!loading && cert && (
        <>
          <div className="no-print flex flex-wrap gap-3 justify-end mb-5">
            <button onClick={copyLink} className="btn btn-outline-light">🔗 {t('certificate.share', 'Sao chép liên kết')}</button>
            <button onClick={() => window.print()} className="btn btn-primary">🖨️ {t('certificate.print', 'In / Lưu PDF')}</button>
          </div>

          <article className="cert relative mx-auto max-w-4xl bg-white text-slate-900 rounded-2xl shadow-2xl p-3 sm:p-4">
            <div className="border-[6px] border-double border-amber-500/70 rounded-xl px-6 sm:px-14 py-10 sm:py-14 text-center relative overflow-hidden">
              <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full bg-amber-100" aria-hidden />
              <div className="absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-blue-50" aria-hidden />
              <div className="relative">
                <div className="text-xs sm:text-sm tracking-[0.35em] font-bold text-amber-600 uppercase">{t('certificate.heading', 'Chứng nhận hoàn thành')}</div>
                <div className="mt-2 text-sm text-slate-500">{t('logo.title', 'Khóa Học Lập Trình')}</div>
                <p className="mt-8 text-slate-500">{t('certificate.presented_to', 'Trân trọng chứng nhận')}</p>
                <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold text-slate-900" style={{ fontFamily: 'Georgia, serif' }}>{cert.studentName}</h1>
                <div className="mx-auto mt-4 h-px w-2/3 bg-gradient-to-r from-transparent via-amber-500 to-transparent" />
                <p className="mt-6 text-slate-500">{t('certificate.completed_course', 'đã hoàn thành xuất sắc khóa học')}</p>
                <h2 className="mt-2 text-xl sm:text-3xl font-bold text-blue-700">{cert.course.title}</h2>
                <p className="mt-2 text-sm text-slate-500">{cert.course.totalLessons} {t('courses.lessons', 'bài học')}</p>

                <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end text-sm">
                  <div>
                    <div className="font-semibold">{new Date(cert.completedAt).toLocaleDateString(locale, { day: '2-digit', month: 'long', year: 'numeric' })}</div>
                    <div className="border-t border-slate-300 mt-1 pt-1 text-slate-500">{t('certificate.date', 'Ngày hoàn thành')}</div>
                  </div>
                  <div className="text-5xl" aria-hidden>🏅</div>
                  <div>
                    <div className="font-semibold" style={{ fontFamily: 'Georgia, serif' }}>{cert.course.instructor?.name || t('logo.title', 'Khóa Học Lập Trình')}</div>
                    <div className="border-t border-slate-300 mt-1 pt-1 text-slate-500">{t('certificate.instructor', 'Giảng viên')}</div>
                  </div>
                </div>

                <div className="mt-10 text-[11px] text-slate-400 break-all">
                  {t('certificate.code', 'Mã chứng chỉ')}: <span className="font-mono font-semibold text-slate-600">{cert.code}</span>
                  <br />{t('certificate.verify_at', 'Xác thực tại')}: {shareUrl}
                </div>
              </div>
            </div>
          </article>
        </>
      )}
    </PageShell>
  );
};

export default CertificatePage;
