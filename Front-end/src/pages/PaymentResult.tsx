import React, { useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useLocation, Link } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

const PaymentResult = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const status = params.get('status');
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const isSuccess = status === 'success';
  const checkAuth = useAuthStore((s) => s.checkAuth);

  // Thanh toán thành công → nạp lại danh sách khóa đã sở hữu (mở khóa nút "Vào học", dọn giỏ hàng)
  useEffect(() => {
    if (isSuccess) checkAuth();
  }, [isSuccess, checkAuth]);

  return (
    <div className={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden transition-colors duration-200 ${isDark ? 'bg-[#020817] text-[#e2e8f0]' : 'bg-slate-50 text-slate-800'}`}>
      {/* Tech grid background */}
      <div className="absolute inset-0 pointer-events-none opacity-40" style={{
        backgroundImage: isDark
          ? 'linear-gradient(rgba(59,130,246,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.03) 1px, transparent 1px)'
          : 'linear-gradient(rgba(148,163,184,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.05) 1px, transparent 1px)',
        backgroundSize: '40px 40px',
      }} />
      {/* Glow orb */}
      <div className="absolute bottom-[-100px] left-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)',
          filter: 'blur(40px)'
        }}
      />

      <div className={`max-w-md w-full p-10 rounded-2xl border backdrop-blur-md text-center relative z-10 transition-all ${
        isDark 
          ? 'bg-[rgba(15,23,42,0.8)] border-[rgba(59,130,246,0.2)] shadow-[0_0_40px_rgba(59,130,246,0.15),0_25px_50px_rgba(0,0,0,0.5)]'
          : 'bg-white border-slate-200 shadow-[0_10px_30px_rgba(0,0,0,0.06)]'
      }`}>
        <div className={`h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-6 border ${
          isSuccess 
            ? isDark 
              ? 'bg-green-950/60 text-green-400 border-green-800/30' 
              : 'bg-green-50 text-green-600 border-green-100'
            : isDark 
              ? 'bg-red-950/60 text-red-400 border-red-800/30' 
              : 'bg-red-50 text-red-600 border-red-100'
        }`}>
          {isSuccess ? (
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          ) : (
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          )}
        </div>
        <h2 className={`text-3xl font-extrabold mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
          {isSuccess ? t('payment.success_title') : t('payment.failed_title')}
        </h2>
        <p className={`mb-8 text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
          {isSuccess 
            ? t('payment.success_desc') 
            : t('payment.failed_desc')}
        </p>

        {isSuccess ? (
          <Link
            to="/profile"
            className="btn btn-primary w-full py-3 text-base font-semibold"
          >
            {t('payment.start_learning')}
          </Link>
        ) : (
          <Link
            to="/"
            className="btn btn-outline w-full py-3 text-base font-semibold"
          >
            {t('payment.go_home')}
          </Link>
        )}
      </div>
    </div>
  );
};

export default PaymentResult;
