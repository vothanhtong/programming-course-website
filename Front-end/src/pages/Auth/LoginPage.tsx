import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import AuthLayout from '../../components/ui/Auth/AuthLayout';
import AuthInput from '../../components/ui/Auth/AuthInput';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

const LoginPage: React.FC = () => {
  const { t } = useTranslation();
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  // Ưu tiên ?redirect=... rồi tới state.from; chỉ chấp nhận đường dẫn nội bộ (chống open-redirect)
  const rawFrom = new URLSearchParams(location.search).get('redirect') || (location.state as any)?.from || '/';
  const from = typeof rawFrom === 'string' && rawFrom.startsWith('/') && !rawFrom.startsWith('//') ? rawFrom : '/';

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.email, form.password);
      navigate(from, { replace: true });
    } catch (err: any) {
      setError(err?.message || t('login.error_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={t('nav.login')} subtitle={t('login.subtitle')} glowPosition="top-right">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label={t('enroll.email')}
          type="email"
          placeholder="email@example.com"
          value={form.email}
          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          required
        />

        <AuthInput
          label={t('login.password')}
          type={showPw ? 'text' : 'password'}
          placeholder="••••••••"
          value={form.password}
          onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
          required
          suffix={
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base"
              style={{ color: '#64748b' }}>
              {showPw ? '🙈' : '👁'}
            </button>
          }
        />

        <div className="flex justify-between items-center text-sm">
          <Link to="/admin/login" className="no-underline text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 transition-colors">
            {t('login.admin_login')}
          </Link>
          <Link to="/forgot-password" className="no-underline text-blue-600 dark:text-blue-400 hover:underline font-semibold">
            {t('login.forgot_password')}
          </Link>
        </div>

        {error && <AuthAlert message={error} />}

        <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base font-semibold mt-2">
          {loading ? t('login.submitting') : t('nav.login')}
        </button>
      </form>

      <p className="text-center text-sm mt-6 text-slate-600 dark:text-slate-400">
        {t('login.no_account')}{' '}
        <Link to="/register" className="font-semibold no-underline text-blue-600 dark:text-blue-400 hover:underline">
          {t('login.register_now')}
        </Link>
      </p>
    </AuthLayout>
  );
};

export const AuthAlert: React.FC<{ message: string; success?: boolean }> = ({ message, success }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <div className="px-4 py-2.5 rounded-xl text-sm" style={{
      background: success 
        ? isDark ? 'rgba(16,185,129,0.1)' : 'rgba(16,185,129,0.08)'
        : isDark ? 'rgba(239,68,68,0.1)' : 'rgba(239,68,68,0.08)',
      border: `1px solid ${
        success 
          ? isDark ? 'rgba(16,185,129,0.3)' : 'rgba(16,185,129,0.2)' 
          : isDark ? 'rgba(239,68,68,0.25)' : 'rgba(239,68,68,0.2)'
      }`,
      color: success 
        ? isDark ? '#34d399' : '#059669' 
        : isDark ? '#f87171' : '#dc2626',
    }}>
      {message}
    </div>
  );
};

export default LoginPage;
