import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Course } from '../types';
import { message } from 'antd';

interface CartState {
  items: Course[];
  addToCart: (course: Course) => void;
  removeFromCart: (courseId: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addToCart: (course) => {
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
    }),
    {
      name: 'shopping-cart',
    }
  )
);
