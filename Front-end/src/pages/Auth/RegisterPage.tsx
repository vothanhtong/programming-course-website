import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import AuthLayout from '../../components/ui/Auth/AuthLayout';
import AuthInput from '../../components/ui/Auth/AuthInput';
import { AuthAlert } from './LoginPage';
import { useTheme } from '../../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

const RegisterPage: React.FC = () => {
  const { t } = useTranslation();
  const { register  } = useAuthStore();
  const navigate     = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [form, setForm]       = useState({ fullName: '', email: '', password: '', confirm: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError(t('register.error_mismatch')); return; }
    if (form.password.length < 6) { setError(t('register.error_length')); return; }
    setLoading(true);
    try {
      await register(form.fullName, form.email, form.password);
      navigate('/');
    } catch (err: any) {
      setError(err?.message || t('register.error_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={t('register.title')} subtitle={t('register.subtitle')} glowPosition="bottom-left">
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label={t('enroll.full_name')}
          type="text"
          placeholder="Nguyễn Văn A"
          value={form.fullName}
          onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
          required
        />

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
          placeholder={t('register.password_placeholder')}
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

        <AuthInput
          label={t('register.confirm_password')}
          type="password"
          placeholder={t('register.confirm_password_placeholder')}
          value={form.confirm}
          onChange={e => setForm(f => ({ ...f, confirm: e.target.value }))}
          required
          style={{
            borderColor: form.confirm && form.confirm !== form.password
              ? 'rgba(239,68,68,0.6)' : isDark ? 'rgba(59,130,246,0.2)' : '#cbd5e1',
          }}
        />

        {error && <AuthAlert message={error} />}

        <button type="submit" disabled={loading} className="btn btn-primary w-full py-3 text-base font-semibold mt-2">
          {loading ? t('register.submitting') : t('nav.register')}
        </button>
      </form>

      <p className="text-center text-sm mt-6 text-slate-600 dark:text-slate-400">
        {t('register.has_account')}{' '}
        <Link to="/login" className="font-semibold no-underline text-blue-600 dark:text-blue-400 hover:underline">
          {t('nav.login')}
        </Link>
      </p>
    </AuthLayout>
  );
};

export default RegisterPage;
