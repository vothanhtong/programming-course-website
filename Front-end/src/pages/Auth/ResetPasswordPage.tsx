import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import authApi from '../../api/authApi';
import AuthLayout from '../../components/ui/Auth/AuthLayout';
import AuthInput from '../../components/ui/Auth/AuthInput';
import { AuthAlert } from './LoginPage';
import { useTranslation } from 'react-i18next';

const ResetPasswordPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [form, setForm]       = useState({ newPassword: '', confirm: '' });
  const [msg, setMsg]         = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setMsg('');
    if (form.newPassword !== form.confirm) { setError(t('register.error_mismatch')); return; }
    if (form.newPassword.length < 6) { setError(t('register.error_length')); return; }
    if (!token) { setError(t('resetPassword.invalid_token')); return; }
    setLoading(true);
    try {
      const res = await authApi.resetPassword({ token, newPassword: form.newPassword });
      setMsg(res.message);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err: any) {
      setError(err?.message || t('resetPassword.error_failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title={t('resetPassword.title')} subtitle={t('resetPassword.subtitle')} glowPosition="bottom-left">
      {msg ? (
        <div className="text-center py-4">
          <div className="text-5xl mb-4">✅</div>
          <p className="font-semibold mb-2" style={{ color: '#34d399' }}>{msg}</p>
          <p className="text-sm" style={{ color: '#475569' }}>{t('resetPassword.redirecting')}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {!token && (
            <AuthAlert message={t('resetPassword.invalid_link_alert')} />
          )}

          <AuthInput
            label={t('resetPassword.new_password')}
            type={showPw ? 'text' : 'password'}
            placeholder={t('register.password_placeholder')}
            value={form.newPassword}
            onChange={e => setForm(f => ({ ...f, newPassword: e.target.value }))}
            required
            suffix={
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-transparent border-none cursor-pointer text-base"
                style={{ color: '#475569' }}>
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
              borderColor: form.confirm && form.confirm !== form.newPassword
                ? 'rgba(239,68,68,0.6)' : 'rgba(59,130,246,0.2)',
            }}
          />

          {error && <AuthAlert message={error} />}

          <button type="submit" disabled={loading || !token} className="btn btn-primary w-full py-3 text-base font-semibold">
            {loading ? t('resetPassword.submitting') : t('resetPassword.submit')}
          </button>

          <p className="text-center text-sm" style={{ color: '#475569' }}>
            <Link to="/login" className="no-underline" style={{ color: '#60a5fa' }}>← {t('forgotPassword.back_to_login')}</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPasswordPage;
