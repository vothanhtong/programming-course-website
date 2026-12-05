import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import PageShell from '../../components/layout/PageShell/PageShell';

type Section = { id?: string; title: string; body: string[] };

const CONTENT: Record<'terms' | 'privacy', Record<'vi' | 'en', { title: string; sections: Section[] }>> = {
  terms: {
    vi: {
      title: 'Điều khoản sử dụng',
      sections: [
        { title: '1. Tài khoản', body: ['Bạn chịu trách nhiệm bảo mật thông tin đăng nhập của mình.', 'Mỗi tài khoản chỉ dành cho một người dùng; không chia sẻ tài khoản.'] },
        { title: '2. Quyền truy cập khóa học', body: ['Sau khi thanh toán thành công, bạn được truy cập khóa học trọn đời cho mục đích học tập cá nhân.', 'Nghiêm cấm sao chép, quay màn hình hoặc phân phối lại nội dung khóa học.'] },
        { id: 'refund', title: '3. Chính sách hoàn tiền', body: ['Hoàn 100% học phí trong vòng 7 ngày kể từ ngày thanh toán nếu bạn đã học dưới 30% nội dung.', 'Yêu cầu hoàn tiền gửi qua form Liên hệ, xử lý trong 5–7 ngày làm việc.'] },
        { title: '4. Đánh giá & nội dung người dùng', body: ['Đánh giá phải trung thực, không chứa nội dung xúc phạm; chúng tôi có quyền ẩn đánh giá vi phạm.'] },
        { title: '5. Thay đổi điều khoản', body: ['Điều khoản có thể được cập nhật; phiên bản mới có hiệu lực khi đăng tải trên trang này.'] },
      ],
    },
    en: {
      title: 'Terms of Service',
      sections: [
        { title: '1. Accounts', body: ['You are responsible for keeping your login credentials secure.', 'Each account is for a single user; account sharing is not allowed.'] },
        { title: '2. Course access', body: ['After a successful payment you get lifetime access to the course for personal learning.', 'Copying, screen-recording or redistributing course content is prohibited.'] },
        { id: 'refund', title: '3. Refund policy', body: ['Full refund within 7 days of payment if you have completed less than 30% of the course.', 'Send refund requests via the Contact form; they are processed within 5–7 business days.'] },
        { title: '4. Reviews & user content', body: ['Reviews must be honest and respectful; we may hide reviews that violate this rule.'] },
        { title: '5. Changes', body: ['These terms may be updated; the new version takes effect once published on this page.'] },
      ],
    },
  },
  privacy: {
    vi: {
      title: 'Chính sách bảo mật',
      sections: [
        { title: '1. Dữ liệu chúng tôi thu thập', body: ['Họ tên, email, số điện thoại, ảnh đại diện bạn cung cấp.', 'Tiến độ học tập, kết quả trắc nghiệm, lịch sử đăng ký khóa học.'] },
        { title: '2. Mục đích sử dụng', body: ['Cung cấp và cá nhân hóa trải nghiệm học tập, gửi email xác nhận và hỗ trợ.', 'Chúng tôi không bán dữ liệu cá nhân cho bên thứ ba.'] },
        { title: '3. Bảo mật', body: ['Mật khẩu được mã hóa một chiều (bcrypt). Phiên đăng nhập dùng JWT và cookie HttpOnly.', 'Máy chủ áp dụng giới hạn tần suất, chống NoSQL injection và các header bảo mật.'] },
        { title: '4. Quyền của bạn', body: ['Bạn có thể xem, chỉnh sửa thông tin trong trang Hồ sơ, hoặc yêu cầu xóa tài khoản qua form Liên hệ.'] },
      ],
    },
    en: {
      title: 'Privacy Policy',
      sections: [
        { title: '1. Data we collect', body: ['Your name, email, phone number and avatar.', 'Learning progress, quiz results and enrollment history.'] },
        { title: '2. How we use it', body: ['To provide and personalise your learning experience and to send confirmations and support emails.', 'We never sell personal data to third parties.'] },
        { title: '3. Security', body: ['Passwords are hashed with bcrypt. Sessions use JWT and HttpOnly cookies.', 'The server applies rate limiting, NoSQL-injection protection and security headers.'] },
        { title: '4. Your rights', body: ['You can view and edit your data on the Profile page, or request account deletion via the Contact form.'] },
      ],
    },
  },
};

const LegalPage: React.FC<{ kind: 'terms' | 'privacy' }> = ({ kind }) => {
  const { i18n } = useTranslation();
  const { hash } = useLocation();
  const lang = i18n.language?.startsWith('en') ? 'en' : 'vi';
  const doc = CONTENT[kind][lang];

  useEffect(() => {
    if (hash) setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [hash]);

  return (
    <PageShell title={doc.title} heading={doc.title} subheading={lang === 'en' ? 'Last updated: 05/12/2026' : 'Cập nhật lần cuối: 05/12/2026'}>
      <div className="max-w-3xl glass-card p-6 sm:p-10 space-y-8">
        {doc.sections.map(s => (
          <section key={s.title} id={s.id} className="scroll-mt-28">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3">{s.title}</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              {s.body.map(b => <li key={b}>{b}</li>)}
            </ul>
          </section>
        ))}
      </div>
    </PageShell>
  );
};

export default LegalPage;
