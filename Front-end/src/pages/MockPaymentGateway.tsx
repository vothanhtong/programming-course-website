import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axiosClient';
import { useTheme } from '../contexts/ThemeContext';

const MockPaymentGateway = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const t = params.get('token');
    if (!t) {
      alert('Token không hợp lệ!');
      navigate('/');
    } else {
      setToken(t);
    }
  }, [location, navigate]);

  const handlePayment = async (status: 'success' | 'failed') => {
    if (!token) return;
    try {
      setLoading(true);
      await api.post('/apis/payment/mock-ipn', { token, status });
      navigate(`/payment-result?status=${status}`, { replace: true });
    } catch (error: any) {
      // VD: token đã dùng / đã hủy (409) → không cho thanh toán lại bằng token cũ
      alert(error?.message || 'Đã xảy ra lỗi khi gọi webhook giả lập!');
      navigate('/my-orders', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  if (!token) return null;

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
      <div className="absolute top-[-100px] right-[-100px] w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)'
            : 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)',
          filter: 'blur(40px)'
        }}
      />

      <div className={`max-w-md w-full space-y-8 p-10 rounded-2xl border backdrop-blur-md relative z-10 transition-all ${
        isDark 
          ? 'bg-[rgba(15,23,42,0.8)] border-[rgba(59,130,246,0.2)] shadow-[0_0_40px_rgba(59,130,246,0.15),0_25px_50px_rgba(0,0,0,0.5)]'
          : 'bg-white border-slate-200 shadow-[0_10px_30px_rgba(0,0,0,0.06)]'
      }`}>
        <div className="text-center">
          <div className={`h-16 w-16 border rounded-full flex items-center justify-center mx-auto mb-4 ${
            isDark ? 'bg-blue-950/60 text-blue-400 border-blue-800/30' : 'bg-blue-50 text-blue-600 border-blue-100'
          }`}>
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
          </div>
          <h2 className={`text-3xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>MOCK GATEWAY</h2>
          <p className={`mt-2 text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            Đây là màn hình giả lập cổng thanh toán VNPay/Momo.
          </p>
        </div>

        <div className={`rounded-xl p-6 border mt-8 mb-6 ${
          isDark ? 'bg-slate-900/40 border-[rgba(59,130,246,0.1)]' : 'bg-slate-50 border-slate-100'
        }`}>
          <p className={`text-sm text-center mb-2 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>Vui lòng chọn trạng thái giả lập:</p>
          <div className="space-y-4 mt-6">
            <button
              onClick={() => handlePayment('success')}
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Đang xử lý...' : '✅ Giao dịch THÀNH CÔNG'}
            </button>
            <button
              onClick={() => handlePayment('failed')}
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Đang xử lý...' : '❌ Giao dịch THẤT BẠI / HỦY'}
            </button>
          </div>
        </div>
        
        <p className={`text-xs text-center mt-4 ${isDark ? 'text-slate-500' : 'text-slate-400'}`}>
          Trong môi trường thật, đây sẽ là màn hình quét mã QR của VNPay.
        </p>
      </div>
    </div>
  );
};

export default MockPaymentGateway;
