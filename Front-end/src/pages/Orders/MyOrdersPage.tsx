import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { message } from 'antd';
import PageShell from '../../components/layout/PageShell/PageShell';
import RequireStudent from '../../components/common/RequireStudent/RequireStudent';
import learningApi, { MyEnrollment, PaymentStatus } from '../../api/learningApi';
import { formatPrice, getImageUrl } from '../../utils';

const STATUS_STYLE: Record<PaymentStatus, string> = {
  paid:     'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400',
  pending:  'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400',
  failed:   'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400',
  refunded: 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const OrdersContent: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [orders, setOrders]   = useState<MyEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying]   = useState<string | null>(null);

  useEffect(() => {
    learningApi.getMyEnrollments()
      .then(res => setOrders(res.enrollments))
      .catch(() => message.error(t('orders.error', 'Không thể tải lịch sử đơn hàng')))
      .finally(() => setLoading(false));
  }, [i18n.language, t]);

  const statusLabel: Record<PaymentStatus, string> = {
    paid: t('orders.status.paid', 'Đã thanh toán'),
    pending: t('orders.status.pending', 'Chờ thanh toán'),
    failed: t('orders.status.failed', 'Thất bại'),
    refunded: t('orders.status.refunded', 'Đã hoàn tiền'),
  };

  const payNow = async (id: string) => {
    setPaying(id);
    try {
      const res = await learningApi.createPaymentUrl(id);
      window.location.href = res.paymentUrl;
    } catch (err: any) {
      message.error(err?.message || t('common.error', 'Có lỗi xảy ra'));
      setPaying(null);
    }
  };

  const locale = i18n.language?.startsWith('en') ? 'en-US' : 'vi-VN';

  if (loading) return <div className="flex justify-center py-24"><div className="w-11 h-11 premium-spinner" /></div>;

  if (orders.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-6xl mb-4">🧾</div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{t('orders.empty', 'Bạn chưa có đơn đăng ký nào')}</h2>
        <Link to="/courses" className="btn btn-primary mt-4">{t('myCourses.explore', 'Khám phá khóa học')}</Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {orders.map(o => {
        const course = o.courseId;
        return (
          <div key={o._id} className="glass-card p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-full sm:w-28 h-20 rounded-lg overflow-hidden bg-gradient-to-br from-slate-800 to-blue-900 flex-shrink-0">
              {course?.thumbnail && <img src={getImageUrl(course.thumbnail)} alt="" className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              {course ? (
                <Link to={`/courses/${course.slug}`} className="font-bold text-slate-900 dark:text-white hover:text-blue-500 line-clamp-2">{course.title}</Link>
              ) : (
                <span className="font-bold text-slate-400">{t('orders.course_removed', 'Khóa học đã bị gỡ')}</span>
              )}
              <div className="text-xs text-slate-500 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                <span>#{o._id.slice(-8).toUpperCase()}</span>
                <span>{new Date(o.createdAt).toLocaleString(locale)}</span>
                <span>{o.amount > 0 ? formatPrice(o.amount) : t('courses.free', 'Miễn phí')}</span>
                <span>{({ bank_transfer: t('enroll.bank_transfer', 'Chuyển khoản'), vnpay: 'VNPay', momo: 'MoMo', free: t('courses.free', 'Miễn phí'), granted: t('orders.granted', 'Được cấp') } as Record<string, string>)[o.paymentMethod] || o.paymentMethod}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:flex-col sm:items-end">
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_STYLE[o.paymentStatus]}`}>{statusLabel[o.paymentStatus]}</span>
              {o.paymentStatus === 'paid' && course && (
                <Link to={`/learn/${course.slug}`} className="text-sm font-semibold text-blue-600 dark:text-blue-400">{t('orders.start_learning', 'Vào học')} →</Link>
              )}
              {o.paymentStatus === 'pending' && o.paymentMethod === 'bank_transfer' && (
                <span className="text-xs text-slate-500">{t('orders.awaiting_transfer', 'Chờ xác nhận chuyển khoản')}</span>
              )}
              {(o.paymentStatus === 'pending' || o.paymentStatus === 'failed') && ['vnpay', 'momo'].includes(o.paymentMethod) && course && (
                <button onClick={() => payNow(o._id)} disabled={paying === o._id} className="btn btn-primary !py-1.5 !px-4 !text-sm">
                  {paying === o._id ? '...' : t('orders.pay_now', 'Thanh toán')}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const MyOrdersPage: React.FC = () => {
  const { t } = useTranslation();
  return (
    <PageShell
      title={t('orders.title', 'Lịch sử đơn hàng')}
      heading={t('orders.title', 'Lịch sử đơn hàng')}
      subheading={t('orders.subtitle', 'Theo dõi các khóa học bạn đã đăng ký và trạng thái thanh toán')}
    >
      <RequireStudent><OrdersContent /></RequireStudent>
    </PageShell>
  );
};

export default MyOrdersPage;
