import { create } from 'zustand';
import authApi, { Student } from '../api/authApi';
import { setAccessToken } from '../api/axiosClient';
import learningApi from '../api/learningApi';

interface AuthState {
  student: Student | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: { fullName?: string; phone?: string; bio?: string; avatar?: string }) => Promise<void>;
  checkAuth: () => Promise<void>;
  /** Id các khóa học trong danh sách yêu thích */
  wishlist: string[];
  toggleWishlist: (courseId: string) => Promise<boolean>;
  /** Đã sở hữu khóa học (dựa trên enrolledCourses của tài khoản) */
  isEnrolled: (courseId: string) => boolean;
}

let checkAuthPromise: Promise<void> | null = null;

const toIds = (arr?: any[]): string[] =>
  (arr || []).map((c) => (typeof c === 'string' ? c : c?._id)).filter(Boolean);

export const useAuthStore = create<AuthState>((set, get) => ({
  student: null,
  loading: true,
  wishlist: [],

  isEnrolled: (courseId) => toIds(get().student?.enrolledCourses).includes(courseId),

  toggleWishlist: async (courseId) => {
    const res = await learningApi.toggleWishlist(courseId);
    set({ wishlist: res.wishlist });
    return res.wishlisted;
  },

  checkAuth: () => {
    // Gộp các lần gọi đồng thời (StrictMode, nhiều component) thành 1 request
    if (!checkAuthPromise) {
      checkAuthPromise = authApi.getMe()
        .then((res) => set({ student: res.student, wishlist: toIds(res.student.wishlist), loading: false }))
        .catch(() => {
          setAccessToken(null);
          set({ student: null, wishlist: [], loading: false });
        })
        .finally(() => { checkAuthPromise = null; });
    }
    return checkAuthPromise;
  },

  login: async (email, password) => {
    const res = await authApi.login({ email, password });
    setAccessToken(res.token);
    set({ student: res.student });
    await get().checkAuth(); // nạp đầy đủ hồ sơ (khóa học, wishlist)
  },

  register: async (fullName, email, password) => {
    const res = await authApi.register({ fullName, email, password });
    setAccessToken(res.token);
    set({ student: res.student });
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // ignore logout errors
    }
    setAccessToken(null);
    set({ student: null, wishlist: [] });
  },

  updateProfile: async (data) => {
    await authApi.updateProfile(data);
    const fresh = await authApi.getMe();
    set({ student: fresh.student, wishlist: toIds(fresh.student.wishlist) });
  },
}));
