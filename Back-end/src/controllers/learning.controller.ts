import { Request, Response, NextFunction } from 'express';
import { getStudentId } from '../types';
import { getParam, isValidId, sanitizeStr } from '../utils/validators';
import { learningService } from '../services/learning.service';
import { localize } from '../helpers/localize';

const requireStudent = (req: Request, res: Response): string | null => {
  const studentId = getStudentId(req);
  if (!studentId || !isValidId(studentId)) {
    res.status(401).json({ message: 'Vui lòng đăng nhập' });
    return null;
  }
  return studentId;
};

// GET /apis/courses/:slug/learn  (optional auth)
export const getLearningContent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const slug = getParam(req.params.slug);
    const result = await learningService.getLearningContent(slug, getStudentId(req));
    res.json(localize(result, req.lang || 'vi'));
  } catch (err) { next(err); }
};

// POST /apis/courses/review  (student auth)
export const postReview = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { courseId, rating, comment } = req.body;
    if (!courseId || !isValidId(courseId)) {
      res.status(400).json({ message: 'courseId không hợp lệ' }); return;
    }
    const ratingNum = parseInt(rating, 10);
    if (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      res.status(400).json({ message: 'Rating phải từ 1 đến 5' }); return;
    }
    const text = sanitizeStr(comment || '', 1000);
    if (text.length < 10) {
      res.status(400).json({ message: 'Nội dung đánh giá cần ít nhất 10 ký tự' }); return;
    }
    const studentId = requireStudent(req, res);
    if (!studentId) return;

    const { updated } = await learningService.upsertReview(studentId, courseId, ratingNum, text);
    res.status(updated ? 200 : 201).json({
      updated,
      message: updated
        ? 'Đã cập nhật đánh giá của bạn. Đánh giá sẽ hiển thị lại sau khi được duyệt.'
        : 'Cảm ơn bạn đã đánh giá! Đánh giá sẽ hiển thị sau khi được duyệt.',
    });
  } catch (err) { next(err); }
};

// GET /apis/certificates/:code  (public)
export const getCertificate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const code = getParam(req.params.code).toLowerCase();
    const result = await learningService.getCertificate(code);
    res.json(localize(result, req.lang || 'vi'));
  } catch (err) { next(err); }
};

// GET /apis/progress/my-enrollments
export const getMyEnrollments = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const studentId = requireStudent(req, res);
    if (!studentId) return;
    const result = await learningService.getMyEnrollments(studentId);
    res.json(localize(result, req.lang || 'vi'));
  } catch (err) { next(err); }
};

// GET /apis/auth/wishlist
export const getWishlist = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const studentId = requireStudent(req, res);
    if (!studentId) return;
    const result = await learningService.getWishlist(studentId);
    res.json(localize(result, req.lang || 'vi'));
  } catch (err) { next(err); }
};

// POST /apis/auth/wishlist/:courseId  (toggle)
export const toggleWishlist = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const studentId = requireStudent(req, res);
    if (!studentId) return;
    const courseId = getParam(req.params.courseId);
    if (!isValidId(courseId)) { res.status(400).json({ message: 'courseId không hợp lệ' }); return; }
    const result = await learningService.toggleWishlist(studentId, courseId);
    res.json({
      ...result,
      message: result.wishlisted ? 'Đã thêm vào danh sách yêu thích' : 'Đã xóa khỏi danh sách yêu thích',
    });
  } catch (err) { next(err); }
};
