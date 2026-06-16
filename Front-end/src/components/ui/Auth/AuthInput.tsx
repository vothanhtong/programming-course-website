import React from 'react';
import { useTheme } from '../../../contexts/ThemeContext';

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  suffix?: React.ReactNode;
}

/**
 * Reusable input for all auth pages.
 * Supports light and dark mode styling dynamically.
 * Accepts an optional `suffix` slot for password-toggle buttons etc.
 */
const AuthInput: React.FC<AuthInputProps> = ({ label, suffix, className, style, ...props }) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const baseStyle: React.CSSProperties = {
    background: isDark ? 'rgba(30,41,59,0.8)' : '#ffffff',
    border: isDark ? '1px solid rgba(59,130,246,0.2)' : '1px solid #cbd5e1',
    color: isDark ? '#e2e8f0' : '#1e293b',
  };

  const onFocus = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = 'rgba(59,130,246,0.6)';
    e.currentTarget.style.boxShadow   = isDark 
      ? '0 0 0 3px rgba(59,130,246,0.1)' 
      : '0 0 0 3px rgba(59,130,246,0.15)';
  };
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.borderColor = isDark ? 'rgba(59,130,246,0.2)' : '#cbd5e1';
    e.currentTarget.style.boxShadow   = 'none';
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: isDark ? '#94a3b8' : '#475569' }}>{label}</label>
      <div className="relative">
        <input
          {...props}
          className={`w-full px-4 py-3 rounded-xl text-sm outline-none transition-all ${suffix ? 'pr-12' : ''} ${className ?? ''}`}
          style={{ ...baseStyle, ...style }}
          onFocus={onFocus}
          onBlur={onBlur}
        />
        {suffix}
      </div>
    </div>
  );
};

export default AuthInput;
