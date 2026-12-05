import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageShell from '../../components/layout/PageShell/PageShell';

const FAQ_VI: [string, string][] = [
  ['Tôi cần biết gì trước khi học?', 'Phần lớn khóa học cấp độ "Cơ bản" không yêu cầu kiến thức trước. Yêu cầu cụ thể được ghi trong trang chi tiết từng khóa học.'],
  ['Làm sao để đăng ký khóa học?', 'Mở trang khóa học → nhấn "Đăng ký ngay" → điền thông tin và chọn phương thức thanh toán. Khóa miễn phí được kích hoạt ngay lập tức.'],
  ['Sau khi thanh toán bao lâu thì được học?', 'Thanh toán online được kích hoạt tự động ngay sau khi giao dịch thành công. Chuyển khoản ngân hàng sẽ được xác nhận trong giờ làm việc.'],
  ['Tôi có được học thử không?', 'Có. Các bài có nhãn "Học thử" xem được miễn phí, không cần đăng ký.'],
  ['Tôi học trong bao lâu?', 'Bạn được truy cập trọn đời, bao gồm các bản cập nhật nội dung sau này.'],
  ['Làm sao nhận chứng chỉ?', 'Hoàn thành 100% bài học trong khóa, nút "Chứng chỉ" sẽ xuất hiện trong trang học. Chứng chỉ có mã xác thực và đường dẫn công khai để chia sẻ.'],
  ['Chính sách hoàn tiền thế nào?', 'Hoàn tiền 100% trong 7 ngày nếu bạn học dưới 30% nội dung. Xem chi tiết tại Điều khoản sử dụng.'],
  ['Tôi quên mật khẩu?', 'Dùng chức năng "Quên mật khẩu" ở trang đăng nhập, liên kết đặt lại sẽ được gửi tới email của bạn.'],
];

const FAQ_EN: [string, string][] = [
  ['What do I need to know before starting?', 'Most "Beginner" courses require no prior knowledge. Specific requirements are listed on each course page.'],
  ['How do I enroll?', 'Open a course page → click "Enroll now" → fill in your details and choose a payment method. Free courses are activated instantly.'],
  ['How soon can I start after paying?', 'Online payments are activated automatically right after a successful transaction. Bank transfers are confirmed during business hours.'],
  ['Can I try before buying?', 'Yes. Lessons labelled "Preview" are free to watch without enrolling.'],
  ['How long do I have access?', 'Lifetime access, including future content updates.'],
  ['How do I get a certificate?', 'Complete 100% of the lessons and a "Certificate" button appears on the learning page. Each certificate has a verification code and a public link.'],
  ['What is the refund policy?', 'Full refund within 7 days if you have completed less than 30% of the course. See the Terms of Service.'],
  ['I forgot my password', 'Use "Forgot password" on the login page and we will email you a reset link.'],
];

const FaqPage: React.FC = () => {
  const { i18n } = useTranslation();
  const en = i18n.language?.startsWith('en');
  const items = en ? FAQ_EN : FAQ_VI;
  const [open, setOpen] = useState<number | null>(0);

  return (
    <PageShell
      title="FAQ"
      heading={en ? 'Frequently asked questions' : 'Câu hỏi thường gặp'}
      subheading={en ? 'Everything you need to know about learning with us' : 'Mọi điều bạn cần biết khi học cùng chúng tôi'}
    >
      <div className="max-w-3xl space-y-3">
        {items.map(([q, a], i) => (
          <div key={q} className="glass-card overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              className="w-full flex justify-between items-center gap-4 text-left px-5 py-4 bg-transparent border-none cursor-pointer font-semibold text-slate-900 dark:text-slate-100"
            >
              {q}
              <span className={`transition-transform text-blue-500 ${open === i ? 'rotate-45' : ''}`}>＋</span>
            </button>
            {open === i && <p className="px-5 pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{a}</p>}
          </div>
        ))}
        <p className="pt-6 text-sm text-slate-500">
          {en ? 'Still have questions?' : 'Vẫn còn thắc mắc?'}{' '}
          <Link to="/#contact" className="text-blue-600 dark:text-blue-400 font-semibold">{en ? 'Contact us' : 'Liên hệ với chúng tôi'}</Link>
        </p>
      </div>
    </PageShell>
  );
};

export default FaqPage;
