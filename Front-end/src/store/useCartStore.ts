import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course } from '../types';
import { message } from 'antd';
import { useAuthStore } from './useAuthStore';

interface CartState {
  items: Course[];
  addToCart: (course: Course) => void;
  removeFromCart: (courseId: string) => void;
  clearCart: () => void;
  /** Bỏ các khóa đã sở hữu khỏi giỏ */
  removeOwned: (isOwned: (courseId: string) => boolean) => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (course) => {
        if (useAuthStore.getState().isEnrolled(course._id)) {
          message.info('Bạn đã sở hữu khóa học này.');
          return;
        }
        const currentItems = get().items;
        const exists = currentItems.some((item) => item._id === course._id);
        if (exists) {
          message.warning('Khóa học này đã có trong giỏ hàng.');
          return;
        }
        set({ items: [...currentItems, course] });
        message.success('Đã thêm khóa học vào giỏ hàng.');
      },
      removeFromCart: (courseId) => {
        set({ items: get().items.filter((item) => item._id !== courseId) });
      },
      clearCart: () => set({ items: [] }),
      removeOwned: (isOwned) => {
        const items = get().items;
        const kept = items.filter((item) => !isOwned(item._id));
        if (kept.length !== items.length) set({ items: kept });
      },
    }),
    {
      name: 'shopping-cart',
    }
  )
);
