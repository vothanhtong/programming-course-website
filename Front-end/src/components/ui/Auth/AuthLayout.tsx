import React from 'react';
import Navbar from '../../layout/Navbar/Navbar';
import Footer from '../../layout/Footer/Footer';
import Logo from '../../layout/Navbar/Logo';
import { useTheme } from '../../../contexts/ThemeContext';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  glowPosition?: 'top-right' | 'bottom-left';
}

/**
 * Shared layout component for authentication pages
 * Provides consistent styling and structure for login, register, forgot password pages
 */
const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  title,
  subtitle,
  glowPosition = 'top-right',
}) => {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const glowStyles = {
    'top-right': {
      top: '-150px',
      right: '-100px',
      width: '500px',
      height: '500px',
      background: isDark
        ? 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)'
        : 'radial-gradient(circle, rgba(59,130,246,0.06) 0%, transparent 70%)',
    },
    'bottom-left': {
      bottom: '-100px',
      left: '-100px',
      width: '400px',
      height: '400px',
      background: isDark
        ? 'radial-gradient(circle, rgba(139,92,246,0.12) 0%, transparent 70%)'
        : 'radial-gradient(circle, rgba(139,92,246,0.05) 0%, transparent 70%)',
    },
  };

  return (
    <>
      <Navbar />
      <main
        className="page-transition min-h-screen flex items-center justify-center px-4 pt-20 pb-16 transition-colors duration-200"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, #020817 0%, #0f172a 60%, #0d1526 100%)'
            : 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 60%, #e2e8f0 100%)',
        }}
      >
        {/* Grid background */}
        <div className="fixed inset-0 pointer-events-none opacity-40" style={{
          backgroundImage: isDark
            ? 'linear-gradient(rgba(59,130,246,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.04) 1px, transparent 1px)'
            : 'linear-gradient(rgba(148,163,184,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.06) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }} />

        {/* Glow effect */}
        <div
          className="fixed rounded-full pointer-events-none"
          style={{
            ...glowStyles[glowPosition],
            filter: 'blur(40px)',
          }}
        />

        <div className="relative z-10 w-full max-w-md">
          {/* Card */}
          <div className={`rounded-2xl p-8 border backdrop-blur-md transition-all ${
            isDark 
              ? 'bg-[rgba(15,23,42,0.85)] border-[rgba(59,130,246,0.2)] shadow-[0_0_40px_rgba(59,130,246,0.15),0_25px_50px_rgba(0,0,0,0.5)]'
              : 'bg-white border-slate-200 shadow-[0_10px_30px_rgba(0,0,0,0.06)]'
          }`}>
            {/* Logo */}
            <div className="flex justify-center mb-8">
              <Logo variant={isDark ? 'light' : 'dark'} size="sm" />
            </div>

            {/* Title */}
            <h1 className={`text-2xl font-extrabold text-center mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>{title}</h1>
            <p className="text-center text-sm mb-8" style={{ color: isDark ? '#94a3b8' : '#64748b' }}>
              {subtitle}
            </p>

            {/* Content */}
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default AuthLayout;
