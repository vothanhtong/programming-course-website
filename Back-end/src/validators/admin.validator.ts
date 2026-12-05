import { z } from 'zod';

// ── Admin Profile ──────────────────────────────────────────
export const updateAdminProfileSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Họ tên ít nhất 2 ký tự').max(100).optional(),
    email: z.string().email('Email không hợp lệ').optional(),
  }),
});

export const changeAdminPasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
    newPassword: z.string().min(6, 'Mật khẩu mới phải ít nhất 6 ký tự'),
  }),
});

// ── Categories ─────────────────────────────────────────────
export const addCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Tên danh mục ít nhất 2 ký tự'),
    description: z.string().optional(),
    slug: z.string().optional(),
  }),
});

// ── Shared ─────────────────────────────────────────────────
// Chuỗi đa ngôn ngữ: chấp nhận "chuỗi" hoặc { vi, en }
const localized = (min = 0, msg = 'Không được để trống') => z.union([
  z.string().trim().min(min, msg),
  z.object({ vi: z.string().trim().min(min, msg), en: z.string().optional() }),
]);
const optionalLocalized = z.union([
  z.string(),
  z.object({ vi: z.string().optional(), en: z.string().optional() }),
]).optional();

// ── Courses ────────────────────────────────────────────────
export const courseSchema = z.object({
  body: z.object({
    title: localized(3, 'Tên khóa học ít nhất 3 ký tự'),
    category: z.string().min(1, 'Danh mục không được để trống'),
    level: z.enum(['beginner', 'intermediate', 'advanced']),
    price: z.number().min(0).optional(),
    salePrice: z.number().min(0).optional().nullable(),
    isFree: z.boolean().optional(),
    shortDescription: optionalLocalized,
    description: optionalLocalized,
    thumbnail: z.string().optional(),
    previewVideo: z.string().optional(),
    isPublished: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
  }).passthrough(),
});

// ── Lessons ────────────────────────────────────────────────
const videoUrl = z.string().trim().max(500)
  .refine(v => v === '' || /^https?:\/\//i.test(v) || v.startsWith('/uploads/'), 'Link video phải bắt đầu bằng http(s)://')
  .optional();

export const lessonSchema = z.object({
  body: z.object({
    courseId: z.string().min(1, 'Khóa học không được để trống').optional(),
    title: localized(2, 'Tiêu đề bài học ít nhất 2 ký tự'),
    description: optionalLocalized,
    videoUrl,
    duration: z.number().min(0).optional(),
    order: z.number().int().min(1, 'Thứ tự bắt đầu từ 1'),
    isFree: z.boolean().optional(),
    isPublished: z.boolean().optional(),
  }).passthrough(),
});

// ── Students ───────────────────────────────────────────────
export const createStudentSchema = z.object({
  body: z.object({
    fullName: z.string().min(2, 'Họ tên ít nhất 2 ký tự'),
    email: z.string().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu ít nhất 6 ký tự'),
  }),
});

export const updateStudentSchema = z.object({
  body: z.object({
    fullName: z.string().min(2).optional(),
    phone: z.string().optional(),
    bio: z.string().optional(),
  }),
});

export const resetStudentPasswordSchema = z.object({
  body: z.object({
    newPassword: z.string().min(6, 'Mật khẩu mới ít nhất 6 ký tự'),
  }),
});

export const grantCoursesSchema = z.object({
  body: z.object({
    courseIds: z.array(z.string()).min(1, 'Vui lòng chọn ít nhất 1 khóa học'),
  }),
});
