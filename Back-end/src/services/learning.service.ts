import mongoose from 'mongoose';
import CourseModel from '../models/course.models/course.model';
import LessonModel from '../models/course.models/lesson.model';
import ProgressModel from '../models/course.models/progress.model';
import EnrollmentModel from '../models/course.models/enrollment.model';
import ReviewModel from '../models/course.models/review.model';
import StudentModel from '../models/student.model';
import { isValidId } from '../utils/validators';

const httpError = (status: number, message: string) => {
  const err: any = new Error(message);
  err.status = status;
  return err;
};

/**
 * Kiểm tra học viên đã sở hữu khóa học chưa.
 * Nếu có enrollment "paid" theo email nhưng chưa nằm trong enrolledCourses
 * (vd: thanh toán trước khi tạo tài khoản) → tự động đồng bộ.
 */
export const isStudentEnrolled = async (studentId: string, courseId: string): Promise<boolean> => {
  const student = await StudentModel.findById(studentId).select('enrolledCourses email').lean();
  if (!student) return false;

  const owned = (student.enrolledCourses || []).some((id: any) => id.toString() === courseId.toString());
  if (owned) return true;

  const paid = await EnrollmentModel.exists({ courseId, studentEmail: student.email, paymentStatus: 'paid' });
  if (!paid) return false;

  await StudentModel.updateOne({ _id: studentId }, { $addToSet: { enrolledCourses: courseId } });
  return true;
};

/**
 * Đảm bảo bản ghi tiến độ tồn tại và đồng bộ với danh sách bài học hiện tại
 * (admin có thể thêm/xóa bài sau khi học viên đã đăng ký).
 */
export const ensureProgress = async (studentId: string, courseId: string) => {
  const lessons = await LessonModel.find({ courseId, isPublished: true }).select('_id duration').lean();
  let progress = await ProgressModel.findOne({ studentId, courseId });

  if (!progress) {
    progress = await ProgressModel.create({
      studentId,
      courseId,
      totalLessons: lessons.length,
      lessonsProgress: lessons.map((l: any) => ({
        lessonId: l._id, completed: false, watchedSeconds: 0, totalSeconds: l.duration || 0,
      })),
    });
    return progress;
  }

  const lessonIds = new Set(lessons.map((l: any) => l._id.toString()));
  const existing = new Set((progress.lessonsProgress as any[]).map((lp: any) => lp.lessonId.toString()));
  const missing = lessons.filter((l: any) => !existing.has(l._id.toString()));
  const hasRemoved = [...existing].some(id => !lessonIds.has(id));

  if (missing.length === 0 && !hasRemoved && progress.totalLessons === lessons.length) return progress;

  const kept = (progress.lessonsProgress as any[]).filter((lp: any) => lessonIds.has(lp.lessonId.toString()));
  progress.set('lessonsProgress', [
    ...kept,
    ...missing.map((l: any) => ({ lessonId: l._id, completed: false, watchedSeconds: 0, totalSeconds: l.duration || 0 })),
  ]);
  const completed = (progress.lessonsProgress as any[]).filter((lp: any) => lp.completed).length;
  progress.totalLessons = lessons.length;
  progress.completedLessons = completed;
  progress.progressPercentage = lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0;
  // Đã hoàn thành thì giữ nguyên (không thu hồi chứng chỉ khi admin thêm bài mới)
  if (!progress.isCompleted && lessons.length > 0 && completed === lessons.length) {
    progress.isCompleted = true;
    progress.completedAt = new Date();
  }
  await progress.save();
  return progress;
};

export const recalcCourseRating = async (courseId: string | mongoose.Types.ObjectId) => {
  const [agg] = await ReviewModel.aggregate([
    { $match: { courseId: new mongoose.Types.ObjectId(courseId.toString()), isApproved: true } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await CourseModel.updateOne(
    { _id: courseId },
    agg ? { rating: Math.round(agg.avg * 10) / 10, ratingCount: agg.count } : { rating: 0, ratingCount: 0 }
  );
};

export const learningService = {
  /** Nội dung trang học: bài học + video. Bài trả phí chỉ trả video nếu đã đăng ký. */
  async getLearningContent(slug: string, studentId?: string) {
    const course = await CourseModel.findOne({ slug, isPublished: true })
      .select('title slug thumbnail instructor totalLessons level isFree')
      .lean();
    if (!course) throw httpError(404, 'Không tìm thấy khóa học');

    const courseId = course._id.toString();
    const enrolled = studentId && isValidId(studentId) ? await isStudentEnrolled(studentId, courseId) : false;

    const lessons = await LessonModel.find({ courseId, isPublished: true })
      .select('title description videoUrl duration order isFree resources')
      .sort({ order: 1 })
      .lean();

    const safeLessons = lessons.map((l: any) => {
      const unlocked = enrolled || l.isFree;
      return {
        ...l,
        locked: !unlocked,
        videoUrl: unlocked ? l.videoUrl : '',
        resources: unlocked ? l.resources : [],
      };
    });

    let progress = null;
    let myReview = null;
    if (enrolled && studentId) {
      const p = await ensureProgress(studentId, courseId);
      progress = {
        _id: p._id,
        completedLessonIds: (p.lessonsProgress as any[]).filter((lp: any) => lp.completed).map((lp: any) => lp.lessonId.toString()),
        completedLessons: p.completedLessons,
        totalLessons: p.totalLessons,
        progressPercentage: p.progressPercentage,
        isCompleted: p.isCompleted,
      };
      myReview = await ReviewModel.findOne({ courseId, studentId }).select('rating comment isApproved').lean();
    }

    return { course, lessons: safeLessons, isEnrolled: enrolled, progress, myReview };
  },

  /** Chứng chỉ công khai — mã chứng chỉ = id bản ghi tiến độ */
  async getCertificate(code: string) {
    if (!isValidId(code)) throw httpError(404, 'Chứng chỉ không tồn tại');
    const progress = await ProgressModel.findById(code)
      .populate('studentId', 'fullName')
      .populate('courseId', 'title slug instructor totalDuration totalLessons')
      .lean();
    if (!progress || !progress.isCompleted || !progress.studentId || !progress.courseId) {
      throw httpError(404, 'Chứng chỉ không tồn tại hoặc khóa học chưa hoàn thành');
    }
    const student: any = progress.studentId;
    const course: any = progress.courseId;
    return {
      certificate: {
        code: progress._id.toString().toUpperCase(),
        studentName: student.fullName,
        course: { title: course.title, slug: course.slug, instructor: course.instructor, totalLessons: course.totalLessons },
        completedAt: progress.completedAt || progress.updatedAt,
      },
    };
  },

  /** Lịch sử đăng ký / thanh toán của học viên */
  async getMyEnrollments(studentId: string) {
    const student = await StudentModel.findById(studentId).select('email').lean();
    if (!student) throw httpError(404, 'Học viên không tồn tại');
    const enrollments = await EnrollmentModel.find({ studentEmail: student.email })
      .populate('courseId', 'title slug thumbnail price salePrice isFree')
      .sort({ createdAt: -1 })
      .lean();
    return { enrollments };
  },

  async getWishlist(studentId: string) {
    const student = await StudentModel.findById(studentId)
      .populate({
        path: 'wishlist',
        match: { isPublished: true },
        select: 'title slug thumbnail shortDescription price salePrice rating ratingCount enrollmentCount level instructor isFree category totalLessons',
        populate: { path: 'category', select: 'name slug' },
      })
      .select('wishlist')
      .lean();
    if (!student) throw httpError(404, 'Học viên không tồn tại');
    return { courses: (student.wishlist || []).filter(Boolean) };
  },

  async toggleWishlist(studentId: string, courseId: string) {
    const exists = await CourseModel.exists({ _id: courseId, isPublished: true });
    if (!exists) throw httpError(404, 'Khóa học không tồn tại');

    const student = await StudentModel.findById(studentId).select('wishlist');
    if (!student) throw httpError(404, 'Học viên không tồn tại');

    const has = student.wishlist.some(id => id.toString() === courseId);
    const update = has
      ? { $pull: { wishlist: new mongoose.Types.ObjectId(courseId) } }
      : { $addToSet: { wishlist: new mongoose.Types.ObjectId(courseId) } };
    const updated = await StudentModel.findByIdAndUpdate(studentId, update, { new: true }).select('wishlist').lean();
    return { wishlisted: !has, wishlist: (updated?.wishlist || []).map(id => id.toString()) };
  },

  /** Học viên đã đăng ký mới được đánh giá; mỗi người 1 đánh giá / khóa (gửi lại = cập nhật, chờ duyệt lại) */
  async upsertReview(studentId: string, courseId: string, rating: number, comment: string) {
    const course = await CourseModel.exists({ _id: courseId, isPublished: true });
    if (!course) throw httpError(404, 'Khóa học không tồn tại');

    if (!(await isStudentEnrolled(studentId, courseId))) {
      throw httpError(403, 'Bạn cần đăng ký khóa học trước khi đánh giá');
    }

    const student = await StudentModel.findById(studentId).select('fullName avatar').lean();
    if (!student) throw httpError(404, 'Học viên không tồn tại');

    const previous = await ReviewModel.findOneAndUpdate(
      { courseId, studentId },
      {
        courseId, studentId, rating, comment,
        studentName: student.fullName,
        studentAvatar: student.avatar || '',
        isApproved: false,
      },
      { new: false, upsert: true, setDefaultsOnInsert: true }
    ).lean();
    // Chỉ tính lại điểm khi một đánh giá ĐÃ DUYỆT bị sửa (nó quay về trạng thái chờ duyệt).
    // Đánh giá mới chưa duyệt không ảnh hưởng điểm hiển thị.
    if (previous?.isApproved) await recalcCourseRating(courseId);
    const review = await ReviewModel.findOne({ courseId, studentId }).lean();
    return { review, updated: !!previous };
  },
};
