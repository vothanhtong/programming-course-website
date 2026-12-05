import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import EnrollmentModel from '../models/course.models/enrollment.model';
import { enrollmentService } from './enrollment.service';

const PAYMENT_SECRET = process.env.PAYMENT_SECRET || 'mock_payment_secret_2026';

/** Phương thức đi qua cổng thanh toán online (chuyển khoản do admin xác nhận thủ công) */
export const ONLINE_PAYMENT_METHODS = ['vnpay', 'momo'] as const;

const httpError = (status: number, message: string) => {
  const err: any = new Error(message);
  err.status = status;
  return err;
};

export const paymentService = {
  /**
   * Tạo phiên thanh toán mới. Mỗi phiên có một nonce riêng lưu trên đơn hàng;
   * tạo phiên mới sẽ vô hiệu mọi token cũ.
   */
  async createPaymentUrl(enrollmentId: string, amount: number, courseId: string, frontendUrl: string) {
    const nonce = crypto.randomBytes(16).toString('hex');
    await EnrollmentModel.updateOne(
      { _id: enrollmentId, paymentStatus: { $ne: 'paid' } },
      { paymentNonce: nonce, paymentStatus: 'pending' }
    );
    const token = jwt.sign({ enrollmentId, amount, courseId, nonce }, PAYMENT_SECRET, { expiresIn: '1h' });
    return `${frontendUrl}/mock-payment?token=${token}`;
  },

  /**
   * IPN giả lập. Token chỉ dùng được MỘT lần: nonce được xóa nguyên tử (findOneAndUpdate)
   * ngay khi xử lý, kể cả khi giao dịch thất bại → không thể dùng lại token đã hủy.
   */
  async handleIpnWebhook(token: string, status: 'success' | 'failed') {
    let payload: any;
    try {
      payload = jwt.verify(token, PAYMENT_SECRET);
    } catch {
      throw httpError(400, 'Token thanh toán không hợp lệ hoặc đã hết hạn');
    }
    const { enrollmentId, nonce } = payload || {};
    if (!enrollmentId || !nonce) throw httpError(400, 'Token thanh toán không hợp lệ');

    const consumed = await EnrollmentModel.findOneAndUpdate(
      { _id: enrollmentId, paymentNonce: nonce, paymentStatus: 'pending' },
      { paymentNonce: null, ...(status === 'success' ? {} : { paymentStatus: 'failed' }) },
      { new: false }
    ).lean();

    if (!consumed) {
      throw httpError(409, 'Phiên thanh toán đã được sử dụng, đã hủy hoặc không còn hiệu lực');
    }

    if (status !== 'success') {
      return { success: false, message: 'Thanh toán thất bại' };
    }

    // Đánh dấu paid, mở khóa khóa học, gửi email (dùng chung logic duyệt của admin)
    const enrollment = await enrollmentService.adminUpdateEnrollment(enrollmentId, 'paid');
    return { success: true, message: 'Thanh toán thành công', enrollment };
  },
};
