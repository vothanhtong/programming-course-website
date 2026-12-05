import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageShell from '../../components/layout/PageShell/PageShell';
import CourseCard from '../../components/ui/CourseCard/CourseCard';
import CourseCardSkeleton from '../../components/common/Skeleton/CourseCardSkeleton';
import courseApi from '../../api/courseApi';
import type { Category, Course } from '../../types';

const PER_PAGE = 12;

/** Huy hiệu số khóa học cạnh tên danh mục */
const CountBadge: React.FC<{ count?: number; active: boolean }> = ({ count, active }) => {
  const { t } = useTranslation();
  if (!count) return null;
  return (
    <span
      aria-label={t('catalog.result_count', '{{count}} khóa học', { count })}
      className={`ml-2 inline-flex items-center justify-center min-w-[1.5rem] h-5 px-1.5 rounded-full text-xs font-bold ${
        active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
      }`}
    >{count}</span>
  );
};

const CoursesPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [params, setParams] = useSearchParams();

  const search   = params.get('search') || '';
  const category = params.get('category') || '';
  const level    = params.get('level') || '';
  const price    = params.get('price') || '';
  const sort     = params.get('sort') || 'newest';
  const page     = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);

  const [searchInput, setSearchInput] = useState(search);
  const [categories, setCategories]   = useState<Category[]>([]);
  const [courses, setCourses]         = useState<Course[]>([]);
  const [total, setTotal]             = useState(0);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');

  /** Cập nhật query string; mọi thay đổi bộ lọc đưa về trang 1 */
  const updateParams = (patch: Record<string, string>, resetPage = true) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (resetPage) next.delete('page');
    setParams(next);
  };

  useEffect(() => { setSearchInput(search); }, [search]);

  // Debounce ô tìm kiếm 400ms
  useEffect(() => {
    if (searchInput === search) return;
    const id = setTimeout(() => updateParams({ search: searchInput.trim() }), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    courseApi.getCategories().then(res => setCategories(res.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    courseApi.getCourses({
      page, perPage: PER_PAGE,
      search: search || undefined,
      category: category || undefined,
      level: level || undefined,
      price: (price as 'free' | 'paid') || undefined,
      sort: sort as any,
    })
      .then(res => { if (alive) { setCourses(res.courses); setTotal(res.total); } })
      .catch(() => alive && setError(t('catalog.error', 'Không thể tải danh sách khóa học. Vui lòng thử lại.')))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [search, category, level, price, sort, page, i18n.language, t]);

  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const hasFilters = !!(search || category || level || price);

  const pageNumbers = useMemo(() => {
    const nums: (number | '…')[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) nums.push(i);
      else if (nums[nums.length - 1] !== '…') nums.push('…');
    }
    return nums;
  }, [page, totalPages]);

  const goPage = (p: number) => {
    updateParams({ page: p > 1 ? String(p) : '' }, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chip = (active: boolean) =>
    `px-4 py-2 rounded-full text-sm font-semibold border cursor-pointer transition-colors whitespace-nowrap ${active
      ? 'bg-blue-600 border-blue-600 text-white'
      : 'bg-white border-slate-200 text-slate-600 hover:border-blue-400 hover:text-blue-600 dark:bg-slate-900/60 dark:border-slate-700 dark:text-slate-300'}`;

  return (
    <PageShell
      title={t('catalog.title', 'Tất cả khóa học')}
      heading={t('catalog.title', 'Tất cả khóa học')}
      subheading={t('catalog.subtitle', 'Tìm khóa học phù hợp với mục tiêu của bạn')}
    >
      {/* Search + selects */}
      <div className="glass-card p-4 sm:p-5 mb-6 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden>🔍</span>
          <input
            type="search"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
            placeholder={t('catalog.search_placeholder', 'Tìm theo tên khóa học, công nghệ...')}
            aria-label={t('catalog.search', 'Tìm kiếm')}
            className="form-input pl-10"
          />
        </div>
        <select className="form-input md:col-span-2" value={level} onChange={e => updateParams({ level: e.target.value })} aria-label={t('catalog.level', 'Cấp độ')}>
          <option value="">{t('catalog.all_levels', 'Mọi cấp độ')}</option>
          <option value="beginner">{t('courses.level.beginner', 'Cơ bản')}</option>
          <option value="intermediate">{t('courses.level.intermediate', 'Trung cấp')}</option>
          <option value="advanced">{t('courses.level.advanced', 'Nâng cao')}</option>
        </select>
        <select className="form-input md:col-span-2" value={price} onChange={e => updateParams({ price: e.target.value })} aria-label={t('catalog.price', 'Học phí')}>
          <option value="">{t('catalog.all_prices', 'Mọi mức giá')}</option>
          <option value="free">{t('catalog.free', 'Miễn phí')}</option>
          <option value="paid">{t('catalog.paid', 'Có phí')}</option>
        </select>
        <select className="form-input md:col-span-2" value={sort} onChange={e => updateParams({ sort: e.target.value === 'newest' ? '' : e.target.value })} aria-label={t('catalog.sort', 'Sắp xếp')}>
          <option value="newest">{t('catalog.sort_newest', 'Mới nhất')}</option>
          <option value="popular">{t('catalog.sort_popular', 'Phổ biến nhất')}</option>
          <option value="rating">{t('catalog.sort_rating', 'Đánh giá cao')}</option>
          <option value="price_asc">{t('catalog.sort_price_asc', 'Giá tăng dần')}</option>
          <option value="price_desc">{t('catalog.sort_price_desc', 'Giá giảm dần')}</option>
        </select>
      </div>

      {/* Category chips */}
      {categories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 -mx-1 px-1" role="tablist">
          <button className={chip(!category)} onClick={() => updateParams({ category: '' })}>
            {t('courses.all_categories', 'Tất cả danh mục')}
            <CountBadge count={categories.reduce((s, c) => s + (c.courseCount || 0), 0)} active={!category} />
          </button>
          {categories.map(c => (
            <button key={c._id} className={chip(category === c.slug)} onClick={() => updateParams({ category: c.slug })}>
              {c.icon && !c.icon.startsWith('http') ? `${c.icon} ` : ''}{t(`categories.${c.slug}`, c.name) as string}
              <CountBadge count={c.courseCount} active={category === c.slug} />
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mb-5 text-sm text-slate-500 dark:text-slate-400">
        <span>{loading ? t('common.loading', 'Đang tải...') : t('catalog.result_count', '{{count}} khóa học', { count: total })}</span>
        {hasFilters && (
          <button
            onClick={() => { setSearchInput(''); setParams(new URLSearchParams()); }}
            className="bg-transparent border-none text-blue-600 dark:text-blue-400 font-semibold cursor-pointer"
          >
            ✕ {t('catalog.clear_filters', 'Xóa bộ lọc')}
          </button>
        )}
      </div>

      {error && <div className="rounded-xl px-4 py-3 mb-6 text-sm border border-red-200 bg-red-50 text-red-600 dark:bg-red-950/30 dark:border-red-900/50 dark:text-red-400">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }, (_, i) => <CourseCardSkeleton key={i} />)}
        </div>
      ) : courses.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {courses.map(c => <CourseCard key={c._id} course={c} />)}
        </div>
      ) : !error && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🔎</div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{t('catalog.empty_title', 'Không tìm thấy khóa học phù hợp')}</h2>
          <p className="text-sm text-slate-500">{t('catalog.empty_desc', 'Thử từ khóa khác hoặc bỏ bớt bộ lọc.')}</p>
        </div>
      )}

      {/* Pagination */}
      {!loading && totalPages > 1 && (
        <nav className="flex justify-center items-center gap-2 mt-10" aria-label="Pagination">
          <button className={chip(false)} disabled={page <= 1} onClick={() => goPage(page - 1)} aria-label={t('common.prev', 'Trước')}>‹</button>
          {pageNumbers.map((n, i) => n === '…'
            ? <span key={`e${i}`} className="px-2 text-slate-400">…</span>
            : <button key={n} className={chip(n === page)} onClick={() => goPage(n)} aria-current={n === page ? 'page' : undefined}>{n}</button>)}
          <button className={chip(false)} disabled={page >= totalPages} onClick={() => goPage(page + 1)} aria-label={t('common.next', 'Sau')}>›</button>
        </nav>
      )}
    </PageShell>
  );
};

export default CoursesPage;
