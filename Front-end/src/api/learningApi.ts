import axiosClient from './axiosClient';
import { API_ROUTES } from '../constants/apiRoutes';
import type { Course } from '../types';

export interface LessonResource {
  name?: string;
  url?: string;
  type?: 'pdf' | 'zip' | 'link' | 'other';
}

export interface LearnLesson {
  _id: string;
  title: string;
  description?: string;
  videoUrl: string;
  duration: number;
  order: number;
  isFree: boolean;
  locked: boolean;
  resources: LessonResource[];
}

export interface LearnProgress {
  _id: string;
  completedLessonIds: string[];
  completedLessons: number;
  totalLessons: number;
  progressPercentage: number;
  isCompleted: boolean;
}

export interface MyReview {
  rating: number;
  comment?: string;
  isApproved: boolean;
}

export interface LearnResponse {
  course: Pick<Course, '_id' | 'title' | 'slug' | 'thumbnail' | 'instructor' | 'totalLessons' | 'level' | 'isFree'>;
  lessons: LearnLesson[];
  isEnrolled: boolean;
  progress: LearnProgress | null;
  myReview: MyReview | null;
}

export interface Certificate {
  code: string;
  studentName: string;
  course: { title: string; slug: string; instructor?: { name?: string }; totalLessons: number };
  completedAt: string;
}

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export interface MyEnrollment {
  _id: string;
  courseId: Pick<Course, '_id' | 'title' | 'slug' | 'thumbnail' | 'price' | 'salePrice' | 'isFree'> | null;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  createdAt: string;
}

const learningApi = {
  getLearnContent: (slug: string): Promise<LearnResponse> =>
    axiosClient.get(`${API_ROUTES.COURSES.BASE}/${slug}/learn`),

  updateLessonProgress: (courseId: string, lessonId: string, completed: boolean) =>
    axiosClient.put(`${API_ROUTES.PROGRESS.COURSE_BASE}/${courseId}/lesson/${lessonId}`, { completed }) as Promise<{
      progress: { progressPercentage: number; completedLessons: number; totalLessons: number; isCompleted: boolean };
    }>,

  postReview: (data: { courseId: string; rating: number; comment?: string }): Promise<{ message: string }> =>
    axiosClient.post(API_ROUTES.COURSES.REVIEW, data),

  getCertificate: (code: string): Promise<{ certificate: Certificate }> =>
    axiosClient.get(`${API_ROUTES.CERTIFICATES}/${code}`),

  getMyEnrollments: (): Promise<{ enrollments: MyEnrollment[] }> =>
    axiosClient.get(API_ROUTES.PROGRESS.MY_ENROLLMENTS),

  getWishlist: (): Promise<{ courses: Course[] }> =>
    axiosClient.get(API_ROUTES.AUTH.WISHLIST),

  toggleWishlist: (courseId: string): Promise<{ wishlisted: boolean; wishlist: string[]; message: string }> =>
    axiosClient.post(`${API_ROUTES.AUTH.WISHLIST}/${courseId}`),

  createPaymentUrl: (enrollmentId: string): Promise<{ paymentUrl: string }> =>
    axiosClient.post(API_ROUTES.PAYMENT.CREATE_URL, { enrollmentId }),
};

export default learningApi;
