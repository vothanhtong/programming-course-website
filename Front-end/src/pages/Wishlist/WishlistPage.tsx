import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageShell from '../../components/layout/PageShell/PageShell';
import CourseCard from '../../components/ui/CourseCard/CourseCard';
import CourseCardSkeleton from '../../components/common/Skeleton/CourseCardSkeleton';
import RequireStudent from '../../components/common/RequireStudent/RequireStudent';
import learningApi from '../../api/learningApi';
import { useAuthStore } from '../../store/useAuthStore';
import type { Course } from '../../types';

const WishlistContent: React.FC = () => {
  const { t, i18n } = useTranslation();
  const wishlist = useAuthStore(s => s.wishlist);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    learningApi.getWishlist()
      .then(res => setCourses(res.courses))
      .catch(() => setError(t('wishlist.error', 'Không thể tải danh sách yêu thích.')))
      .finally(() => setLoading(false));
  }, [i18n.language, t]);

  // Ẩn ngay khóa học vừa bị bỏ yêu thích (không cần tải lại)
  const visible = courses.filter(c => wishlist.includes(c._id));

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 4 }, (_, i) => <CourseCardSkeleton key={i} />)}
      </div>
    );
  }
  if (error) return <p className="text-red-500">{error}</p>;
  if (visible.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">♡</div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{t('wishlist.empty_title', 'Chưa có khóa học yêu thích')}</h2>
        <p className="text-sm text-slate-500 mb-6">{t('wishlist.empty_desc', 'Nhấn ♡ trên khóa học để lưu lại và xem sau.')}</p>
        <Link to="/courses" className="btn btn-primary">{t('myCourses.explore', 'Khám phá khóa học')}</Link>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {visible.map(c => <CourseCard key={c._id} course={c} />)}
    </div>
  );
};

const WishlistPage: React.FC = () => {
  const { t } = useTranslation();
  return (
    <PageShell
      title={t('wishlist.title', 'Khóa học yêu thích')}
      heading={t('wishlist.title', 'Khóa học yêu thích')}
      subheading={t('wishlist.subtitle', 'Những khóa học bạn đã lưu để học sau')}
    >
      <RequireStudent><WishlistContent /></RequireStudent>
    </PageShell>
  );
};

export default WishlistPage;
