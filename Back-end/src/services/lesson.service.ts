import LessonModel from '../models/course.models/lesson.model';
import CourseModel from '../models/course.models/course.model';

/** Cập nhật tổng số bài & tổng thời lượng (phút) của khóa học theo các bài đã xuất bản */
const syncCourseTotals = async (courseId: unknown) => {
  const lessons = await LessonModel.find({ courseId, isPublished: true }).select('duration').lean();
  await CourseModel.updateOne(
    { _id: courseId },
    { totalLessons: lessons.length, totalDuration: lessons.reduce((s, l: any) => s + (l.duration || 0), 0) }
  );
};

export const lessonService = {
  async adminGetLessons(courseId: string) {
    const lessons = await LessonModel.find({ courseId }).sort({ order: 1 }).lean();
    return { lessons };
  },

  async adminAddLesson(data: any) {
    const lesson = await LessonModel.create(data);
    await syncCourseTotals(data.courseId);
    return lesson;
  },

  async adminUpdateLesson(id: string, data: any) {
    const lesson = await LessonModel.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!lesson) {
      const err: any = new Error('Không tìm thấy bài học');
      err.status = 404;
      throw err;
    }
    await syncCourseTotals(lesson.courseId);
    return lesson;
  },

  async adminDeleteLesson(id: string) {
    const lesson = await LessonModel.findByIdAndDelete(id);
    if (lesson) await syncCourseTotals(lesson.courseId);
  }
};
