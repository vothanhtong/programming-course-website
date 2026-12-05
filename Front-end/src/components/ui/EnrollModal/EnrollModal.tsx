import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import courseApi from '../../../api/courseApi';
import api from '../../../api/axiosClient';
import { useAuthStore } from '../../../store/useAuthStore';
import type { Course, EnrollFormData } from '../../../types';
import { useTranslation } from 'react-i18next';
import { isValidPhone } from '../../../utils';

interface Props { open: boolean; onClose: () => void; course: Course; }

const initialForm: EnrollFormData = {
  courseId: '', studentName: '', studentEmail: '',
  studentPhone: '', paymentMethod: 'bank_transfer', note: '',
};

const EnrollModal: React.FC<Props> = ({ open, onClose, course }) => {
  const { t } = useTranslation();
  const { student, checkAuth } = useAuthStore();
  const [form, setForm]       = useState<EnrollFormData>({ ...initialForm, courseId: course._id });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState('');
  const [isSelectOpen, setIsSelectOpen] = useState(false);

  // Tự điền thông tin từ tài khoản đã đăng nhập
  useEffect(() => {
    if (open && student) {
      setForm(f => ({
        ...f,
        courseId:     course._id,
        studentName:  student.fullName  || f.studentName,
        studentEmail: student.email     || f.studentEmail,
        studentPhone: student.phone     || f.studentPhone,
      }));
    } else if (open) {
      setForm({ ...initialForm, courseId: course._id });
    }
  }, [open, student, course._id]);

  if (!open) return null;

  const price = course.salePrice != null ? course.salePrice : course.price;
  const isLoggedIn = !!student;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.studentName.trim()) return setError(t('enroll.error_name', 'Vui lòng nhập họ tên'));
    if (!form.studentEmail.trim()) return setError(t('enroll.error_email', 'Vui lòng nhập email'));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.studentEmail)) return setError(t('enroll.error_email_invalid', 'Email không hợp lệ'));
    if (!isValidPhone(form.studentPhone)) return setError(t('common.phone_invalid', 'Số điện thoại không hợp lệ (9–15 chữ số)'));
    setLoading(true);
    try {
      const res = await courseApi.enroll(form);
      
      // Chỉ VNPay / MoMo mới chuyển sang cổng thanh toán; chuyển khoản chờ admin xác nhận
      const isOnline = form.paymentMethod === 'vnpay' || form.paymentMethod === 'momo';
      if (!course.isFree && isOnline && res.enrollmentId) {
        const payRes = await api.post('/apis/payment/create-url', { enrollmentId: res.enrollmentId }) as any;
        if (payRes && payRes.paymentUrl) {
          window.location.href = payRes.paymentUrl;
          return; // Dừng lại chờ chuyển trang
        }
      }
      
      if (student) await checkAuth(); // cập nhật "đã sở hữu" ngay, không cần tải lại trang
      setLoading(false);
      setSuccess(true);
    } catch (err: any) {
      setError(err?.message || t('enroll.error_failed', 'Đăng ký thất bại, vui lòng thử lại'));
      setLoading(false); 
    }
  };

  const handleClose = () => {
    // Reset all state to initial values
    setSuccess(false);
    setError('');
    setLoading(false);
    setForm({ ...initialForm, courseId: course._id });
    setIsSelectOpen(false);
    onClose();
  };

  // Auto-close modal after 3 seconds on successful enrollment
  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => {
        handleClose();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const modalContent = (
    <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 sm:p-5"
      style={{ background: 'rgba(2,8,23,0.85)', backdropFilter: 'blur(8px)' }}
      onClick={handleClose}>
      <div className="w-[95%] sm:w-full max-w-lg max-h-[90vh] overflow-y-auto overscroll-contain custom-scrollbar relative rounded-2xl"
        style={{
          background: 'rgba(15,23,42,0.95)',
          border: '1px solid rgba(59,130,246,0.25)',
          boxShadow: '0 0 60px rgba(59,130,246,0.15), 0 25px 50px rgba(0,0,0,0.6)',
        }}
        onClick={e => e.stopPropagation()}>

        {/* Close */}
        <button onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full border-none cursor-pointer flex items-center justify-center transition-all z-10 text-sm"
          style={{ background: 'rgba(59,130,246,0.1)', color: '#64748b', border: '1px solid rgba(59,130,246,0.2)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(59,130,246,0.2)'; (e.currentTarget as HTMLElement).style.color = '#60a5fa'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(59,130,246,0.1)'; (e.currentTarget as HTMLElement).style.color = '#64748b'; }}>
          ✕
        </button>

        {success ? (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">🎉</div>
            <h3 className="text-2xl font-bold mb-3" style={{ color: '#f1f5f9' }}>{t('enroll.success')}</h3>
            <p className="mb-2" style={{ color: '#64748b' }}>
              {t('enroll.thank_you')} <strong style={{ color: '#60a5fa' }}>{course.title}</strong>.
            </p>
            {course.isFree ? (
              <p className="mb-6" style={{ color: '#34d399' }}>
                {t('enroll.added')}
              </p>
            ) : (
              <p className="mb-6" style={{ color: '#64748b' }}>
                {form.paymentMethod === 'bank_transfer'
                  ? t('enroll.bank_pending', 'Đơn của bạn đang chờ xác nhận. Vui lòng chuyển khoản theo hướng dẫn trong email; khóa học sẽ được mở ngay khi chúng tôi nhận được thanh toán. Theo dõi tại trang Đơn hàng.')
                  : t('enroll.contact_confirm')}
              </p>
            )}
            <button className="btn btn-primary" onClick={handleClose}>{t('enroll.close')}</button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="px-8 pt-8 pb-6" style={{ borderBottom: '1px solid rgba(59,130,246,0.15)' }}>
              <h2 className="text-xl font-bold mb-1" style={{ color: '#f1f5f9' }}>{t('enroll.title')}</h2>
              <p className="text-sm mb-3" style={{ color: '#64748b' }}>{course.title}</p>
              <div className="flex items-baseline gap-2.5">
                {course.isFree ? (
                  <span className="text-2xl font-extrabold" style={{ color: '#34d399' }}>{t('courses.free')}</span>
                ) : (
                  <>
                    <span className="text-2xl font-extrabold" style={{ color: '#60a5fa' }}>
                      {price.toLocaleString('vi-VN')}đ
                    </span>
                    {course.salePrice != null && (
                      <span className="text-sm line-through" style={{ color: '#334155' }}>
                        {course.price.toLocaleString('vi-VN')}đ
                      </span>
                    )}
                  </>
                )}
              </div>
              {/* Badge đã đăng nhập */}
              {isLoggedIn && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs"
                  style={{ background: 'rgba(52,211,153,0.1)', border: '1px solid rgba(52,211,153,0.25)', color: '#34d399' }}>
                  {t('enroll.logged_in_auto')}
                </div>
              )}
            </div>

            {/* Form */}
            <form className="px-8 py-6 flex flex-col gap-4" onSubmit={handleSubmit}>
              <div>
                <label className="form-label">{t('enroll.full_name')} <span style={{ color: '#f87171' }}>*</span></label>
                <input className="form-input" type="text" name="studentName"
                  value={form.studentName} onChange={handleChange} placeholder="Nguyễn Văn A" />
              </div>
              <div>
                <label className="form-label">{t('enroll.email')} <span style={{ color: '#f87171' }}>*</span></label>
                <input
                  className="form-input" type="email" name="studentEmail"
                  value={form.studentEmail} onChange={handleChange}
                  placeholder="email@example.com"
                  // Nếu đã đăng nhập → lock email để đảm bảo match với tài khoản
                  readOnly={isLoggedIn}
                  style={isLoggedIn ? { opacity: 0.7, cursor: 'not-allowed' } : {}}
                />
                {isLoggedIn && (
                  <p className="text-xs mt-1" style={{ color: '#475569' }}>
                    {t('enroll.email_auto_note')}
                  </p>
                )}
              </div>
              <div>
                <label className="form-label">{t('enroll.phone')}</label>
                <input className="form-input" type="tel" name="studentPhone"
                  value={form.studentPhone} onChange={handleChange} placeholder="0912 345 678" />
              </div>
              {!course.isFree && (
                <div>
                  <label className="form-label">{t('enroll.payment_method')}</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsSelectOpen(!isSelectOpen)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm transition-all text-left bg-slate-900 border border-blue-500/20 text-[#e2e8f0] focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/10 cursor-pointer"
                      style={{
                        background: 'rgba(30,41,59,0.8)',
                        border: '1px solid rgba(59,130,246,0.2)',
                        color: '#e2e8f0',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="text-base">
                          {form.paymentMethod === 'bank_transfer' && '🏦'}
                          {form.paymentMethod === 'momo' && '🌸'}
                          {form.paymentMethod === 'vnpay' && '💳'}
                          {form.paymentMethod === 'other' && '⚙️'}
                        </span>
                        <span>
                          {form.paymentMethod === 'bank_transfer' && t('enroll.bank_transfer')}
                          {form.paymentMethod === 'momo' && 'Ví MoMo'}
                          {form.paymentMethod === 'vnpay' && 'VNPay'}
                          {form.paymentMethod === 'other' && t('enroll.other_payment', 'Khác')}
                        </span>
                      </div>
                      <span className={`text-xs text-slate-400 transition-transform duration-200 ${isSelectOpen ? 'rotate-180' : ''}`}>▼</span>
                    </button>
                    
                    {isSelectOpen && (
                      <>
                        {/* Overlay to catch clicks outside the dropdown */}
                        <div className="fixed inset-0 z-40" onClick={() => setIsSelectOpen(false)} />
                        
                        <div 
                          className="absolute z-50 left-0 right-0 mt-2 rounded-xl overflow-hidden border border-blue-500/25 shadow-2xl backdrop-blur-xl animate-fade-in"
                          style={{
                            background: 'rgba(15,23,42,0.98)',
                            borderColor: 'rgba(59,130,246,0.25)',
                            boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
                          }}
                        >
                          {[
                            { value: 'bank_transfer', label: t('enroll.bank_transfer'), icon: '🏦' },
                            { value: 'momo', label: 'Ví MoMo', icon: '🌸' },
                            { value: 'vnpay', label: 'VNPay', icon: '💳' },
                            { value: 'other', label: t('enroll.other_payment', 'Khác'), icon: '⚙️' },
                          ].map(opt => {
                            const isSelected = opt.value === form.paymentMethod;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setForm({ ...form, paymentMethod: opt.value });
                                  setIsSelectOpen(false);
                                }}
                                className={`w-full flex items-center gap-2.5 px-4 py-3 text-sm text-left transition-colors cursor-pointer border-none ${
                                  isSelected 
                                    ? 'bg-blue-600/20 text-blue-400' 
                                    : 'bg-transparent text-slate-300 hover:bg-blue-600/10 hover:text-white'
                                }`}
                              >
                                <span className="text-base">{opt.icon}</span>
                                <span className="flex-1 font-medium">{opt.label}</span>
                                {isSelected && <span className="text-xs text-blue-400 font-bold">✓</span>}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              )}
              <div>
                <label className="form-label">{t('enroll.note')}</label>
                <textarea className="form-input resize-y" name="note"
                  value={form.note} onChange={handleChange}
                  placeholder={t('enroll.note_placeholder')} rows={3} />
              </div>

              {error && (
                <div className="px-4 py-2.5 rounded-lg text-sm"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171' }}>
                  {error}
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                {loading ? t('enroll.submit_loading') : t('enroll.submit')}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default EnrollModal;
