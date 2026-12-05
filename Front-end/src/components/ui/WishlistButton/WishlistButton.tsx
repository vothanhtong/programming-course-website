import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { message } from 'antd';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../../store/useAuthStore';

interface Props {
  courseId: string;
  /** "icon": nút tròn nhỏ; "full": nút có chữ */
  variant?: 'icon' | 'full';
  className?: string;
}

const WishlistButton: React.FC<Props> = ({ courseId, variant = 'icon', className = '' }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { student, wishlist, toggleWishlist } = useAuthStore();
  const [busy, setBusy] = useState(false);
  const active = wishlist.includes(courseId);

  const handleClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!student) {
      message.info(t('wishlist.login_required', 'Vui lòng đăng nhập để lưu khóa học yêu thích'));
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    setBusy(true);
    try {
      const added = await toggleWishlist(courseId);
      message.success(added ? t('wishlist.added', 'Đã thêm vào yêu thích') : t('wishlist.removed', 'Đã bỏ khỏi yêu thích'));
    } catch (err: any) {
      message.error(err?.message || t('common.error', 'Có lỗi xảy ra'));
    } finally {
      setBusy(false);
    }
  };

  const label = active ? t('wishlist.remove', 'Bỏ yêu thích') : t('wishlist.add', 'Yêu thích');

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={active}
        className={`btn w-full border-2 ${active
          ? 'bg-rose-50 border-rose-300 text-rose-600 dark:bg-rose-950/30 dark:border-rose-800/60 dark:text-rose-400'
          : 'bg-transparent border-slate-300 text-slate-700 hover:border-rose-400 hover:text-rose-500 dark:border-white/15 dark:text-slate-200'} ${className}`}
      >
        <span aria-hidden>{active ? '♥' : '♡'}</span> {label}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`w-9 h-9 rounded-full flex items-center justify-center text-lg border-none cursor-pointer backdrop-blur transition-transform hover:scale-110 ${active ? 'bg-rose-500 text-white' : 'bg-black/40 text-white'} ${className}`}
    >
      {active ? '♥' : '♡'}
    </button>
  );
};

export default WishlistButton;
