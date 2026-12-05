import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import learningApi, { MyReview } from '../../../api/learningApi';
import type { Review } from '../../../types';
import { getImageUrl } from '../../../utils';

export const Stars: React.FC<{ value: number; size?: string }> = ({ value, size = 'text-base' }) => (
  <span className={`inline-flex gap-0.5 ${size}`} aria-label={`${value}/5`}>
    {[1, 2, 3, 4, 5].map(i => (
      <span key={i} className={i <= Math.round(value) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}>★</span>
    ))}
  </span>
);

interface FormProps {
  courseId: string;
  existing?: MyReview | null;
  onSubmitted?: () => void;
}

/** Form đánh giá — chỉ dùng khi học viên đã đăng ký khóa học */
export const ReviewForm: React.FC<FormProps> = ({ courseId, existing, onSubmitted }) => {
  const { t } = useTranslation();
  const [rating, setRating]   = useState(existing?.rating || 5);
  const [hover, setHover]     = useState(0);
  const [comment, setComment] = useState(existing?.comment || '');
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState<{ ok: boolean; msg: string } | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 10) {
      setResult({ ok: false, msg: t('reviews.min_length', 'Nội dung đánh giá cần ít nhất 10 ký tự') });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await learningApi.postReview({ courseId, rating, comment: comment.trim() });
      setResult({ ok: true, msg: res.message });
      onSubmitted?.();
    } catch (err: any) {
      setResult({ ok: false, msg: err?.message || t('common.error', 'Có lỗi xảy ra') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="glass-card p-5 sm:p-6 space-y-4">
      <h3 className="text-lg font-bold text-slate-900 dark:text-white">
        {existing ? t('reviews.update_title', 'Cập nhật đánh giá của bạn') : t('reviews.write_title', 'Viết đánh giá')}
      </h3>
      {existing && !existing.isApproved && (
        <p className="text-xs text-amber-600 dark:text-amber-400">⏳ {t('reviews.pending', 'Đánh giá của bạn đang chờ duyệt')}</p>
      )}
      <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)} role="radiogroup" aria-label={t('reviews.rating', 'Số sao')}>
        {[1, 2, 3, 4, 5].map(i => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === i}
            aria-label={`${i} sao`}
            onMouseEnter={() => setHover(i)}
            onClick={() => setRating(i)}
            className={`text-3xl bg-transparent border-none cursor-pointer p-0.5 transition-transform hover:scale-110 ${(hover || rating) >= i ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}`}
          >★</button>
        ))}
        <span className="ml-2 text-sm text-slate-500">{hover || rating}/5</span>
      </div>
      <textarea
        className="form-input min-h-[110px]"
        maxLength={1000}
        minLength={10}
        required
        value={comment}
        onChange={e => setComment(e.target.value)}
        placeholder={t('reviews.placeholder', 'Chia sẻ cảm nhận của bạn về khóa học...')}
      />
      {result && (
        <p className={`text-sm ${result.ok ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{result.msg}</p>
      )}
      <button type="submit" disabled={loading} className="btn btn-primary">
        {loading ? t('common.sending', 'Đang gửi...') : t('reviews.submit', 'Gửi đánh giá')}
      </button>
    </form>
  );
};

/** Danh sách đánh giá + điểm trung bình */
export const ReviewList: React.FC<{ reviews: Review[]; rating: number; ratingCount: number }> = ({ reviews, rating, ratingCount }) => {
  const { t, i18n } = useTranslation();
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <div className="text-5xl font-extrabold text-amber-500">{rating.toFixed(1)}</div>
        <div>
          <Stars value={rating} size="text-xl" />
          <div className="text-sm text-slate-500">{ratingCount} {t('courses.reviews', 'đánh giá')}</div>
        </div>
      </div>
      {reviews.length === 0 ? (
        <p className="text-sm text-slate-500">{t('reviews.empty', 'Chưa có đánh giá nào cho khóa học này.')}</p>
      ) : (
        <ul className="space-y-4 list-none">
          {reviews.map(r => (
            <li key={r._id} className="glass-card p-4 flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold flex items-center justify-center flex-shrink-0 overflow-hidden">
                {r.studentAvatar ? <img src={getImageUrl(r.studentAvatar)} alt="" className="w-full h-full object-cover" /> : r.studentName?.[0]}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{r.studentName}</span>
                  <Stars value={r.rating} size="text-sm" />
                  <span className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString(i18n.language?.startsWith('en') ? 'en-US' : 'vi-VN')}</span>
                </div>
                {r.comment && <p className="text-sm mt-1 text-slate-600 dark:text-slate-300 whitespace-pre-line">{r.comment}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
