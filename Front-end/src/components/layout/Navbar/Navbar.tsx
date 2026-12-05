import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import Logo from './Logo';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../../contexts/ThemeContext';
import { getImageUrl } from '../../../utils';
import { useCartStore } from '../../../store/useCartStore';
import EnrollModal from '../../ui/EnrollModal/EnrollModal';
import { Course } from '../../../types';

// navLinks will be defined inside the component to use translations
const Navbar: React.FC = () => {
  const { student, logout  } = useAuthStore();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { items, removeFromCart, clearCart, removeOwned } = useCartStore();
  const isEnrolled = useAuthStore((s) => s.isEnrolled);

  // Khóa đã mua/đăng ký thì tự rời khỏi giỏ
  useEffect(() => {
    if (student) removeOwned(isEnrolled);
  }, [student, items.length, removeOwned, isEnrolled]);
  
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedCartCourse, setSelectedCartCourse] = useState<Course | null>(null);

  // BUG-12 FIX: useMemo tránh tạo lại array navLinks mỗi render
  // `to`: chuyển trang; không có `to`: cuộn tới section trên trang chủ
  const navLinks = useMemo<{ label: string; id: string; to?: string }[]>(() => [
    { label: t('nav.courses'), id: 'courses', to: '/courses' },
    { label: t('nav.about'),   id: 'about',   to: '/about' },
    { label: t('nav.faq', 'FAQ'), id: 'faq',  to: '/faq' },
    { label: t('nav.contact'), id: 'contact' },
  ], [t]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close menus on outside click
  useEffect(() => {
    if (!userMenuOpen && !cartOpen) return;
    const handler = () => {
      setUserMenuOpen(false);
      setCartOpen(false);
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [userMenuOpen, cartOpen]);

  const scrollTo = useCallback((id: string) => {
    setMenuOpen(false);
    const link = navLinks.find(l => l.id === id);
    if (link?.to) { navigate(link.to); return; }
    // If not on homepage, navigate there first then scroll
    if (window.location.pathname !== '/') {
      navigate('/');
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }), 300);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [navigate, navLinks]);

  const handleLogout = useCallback(() => {
    logout();
    setUserMenuOpen(false);
    navigate('/');
  }, [logout, navigate]);

  const isDark = theme === 'dark';

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'py-3' : 'py-4'}`}
      style={{
        background: scrolled
          ? isDark ? 'rgba(9,15,29,0.92)' : 'rgba(255,255,255,0.92)'
          : 'transparent',
        backdropFilter: scrolled ? 'blur(16px)' : 'none',
        borderBottom: scrolled
          ? isDark ? '1px solid rgba(59,130,246,0.15)' : '1px solid rgba(226,232,240,0.8)'
          : 'none',
        boxShadow: scrolled
          ? isDark ? '0 4px 24px rgba(0,0,0,0.4)' : '0 4px 24px rgba(0,0,0,0.08)'
          : 'none',
      }}
    >
      <div className="container flex items-center gap-4 md:gap-8">
        <a href="/" aria-label="Khóa Lập Trình" className="flex-shrink-0">
          <Logo variant={isDark ? 'light' : 'dark'} size="sm" />
        </a>

        {/* Desktop nav */}
        <ul className="hidden lg:flex list-none gap-1 ml-auto">
          {navLinks.map((link) => (
            <li key={link.id}>
              <button
                onClick={() => scrollTo(link.id)}
                className="px-3 py-2 text-sm lg:text-base font-semibold transition-all rounded-lg whitespace-nowrap cursor-pointer bg-transparent border-none flex items-center justify-center"
                style={{ color: isDark ? '#94a3b8' : '#475569' }}
                onMouseEnter={e => { (e.currentTarget).style.color = '#60a5fa'; (e.currentTarget).style.background = 'rgba(59,130,246,0.08)'; }}
                onMouseLeave={e => { (e.currentTarget).style.color = isDark ? '#94a3b8' : '#475569'; (e.currentTarget).style.background = 'transparent'; }}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Auth area */}
        <div className="hidden lg:flex items-center gap-3">
          {student ? (
            <div className="relative" onClick={e => e.stopPropagation()}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl cursor-pointer transition-all border whitespace-nowrap"
                style={{
                  background: 'rgba(59,130,246,0.1)',
                  border: '1px solid rgba(59,130,246,0.25)',
                  color: isDark ? '#e2e8f0' : '#1e293b',
                }}
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold overflow-hidden flex-shrink-0">
                  {student.avatar
                    ? <img src={getImageUrl(student.avatar)} alt={student.fullName} className="w-full h-full object-cover" />
                    : student.fullName[0]}
                </div>
                <span className="text-sm font-medium max-w-[120px] truncate">{student.fullName}</span>
                <span className="text-xs" style={{ color: '#64748b' }}>▾</span>
              </button>

              {userMenuOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden"
                  style={{
                    background: isDark ? 'rgba(9,15,29,0.97)' : 'rgba(255,255,255,0.98)',
                    border: isDark ? '1px solid rgba(59,130,246,0.2)' : '1px solid rgba(226,232,240,0.8)',
                    boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(0,0,0,0.12)',
                  }}
                >
                  <button
                    onClick={() => { navigate('/profile'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm bg-transparent border-none cursor-pointer transition-all text-left"
                    style={{ color: isDark ? '#94a3b8' : '#475569' }}
                    onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(59,130,246,0.1)'; (e.currentTarget).style.color = isDark ? '#e2e8f0' : '#1e293b'; }}
                    onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; (e.currentTarget).style.color = isDark ? '#94a3b8' : '#475569'; }}
                  >
                     👤 {t('nav.profile')}
                  </button>

                  <button
                    onClick={() => { navigate('/my-courses'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm bg-transparent border-none cursor-pointer transition-all text-left"
                    style={{ color: isDark ? '#94a3b8' : '#475569' }}
                    onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(59,130,246,0.1)'; (e.currentTarget).style.color = isDark ? '#e2e8f0' : '#1e293b'; }}
                    onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; (e.currentTarget).style.color = isDark ? '#94a3b8' : '#475569'; }}
                  >
                     📚 {t('nav.my_courses')}
                  </button>
                  <button
                    onClick={() => { navigate('/wishlist'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm bg-transparent border-none cursor-pointer transition-all text-left"
                    style={{ color: isDark ? '#94a3b8' : '#475569' }}
                    onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(59,130,246,0.1)'; (e.currentTarget).style.color = isDark ? '#e2e8f0' : '#1e293b'; }}
                    onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; (e.currentTarget).style.color = isDark ? '#94a3b8' : '#475569'; }}
                  >
                     ♡ {t('nav.wishlist', 'Yêu thích')}
                  </button>
                  <button
                    onClick={() => { navigate('/my-orders'); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm bg-transparent border-none cursor-pointer transition-all text-left"
                    style={{ color: isDark ? '#94a3b8' : '#475569' }}
                    onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(59,130,246,0.1)'; (e.currentTarget).style.color = isDark ? '#e2e8f0' : '#1e293b'; }}
                    onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; (e.currentTarget).style.color = isDark ? '#94a3b8' : '#475569'; }}
                  >
                     🧾 {t('nav.orders', 'Đơn hàng')}
                  </button>
                  <div style={{ borderTop: '1px solid rgba(59,130,246,0.15)' }} />
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-sm bg-transparent border-none cursor-pointer transition-all text-left"
                    style={{ color: '#f87171' }}
                    onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(239,68,68,0.1)'; }}
                    onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; }}
                  >
                     🚪 {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => navigate('/login')}
                className="px-3 py-2 text-sm lg:text-base font-semibold transition-all rounded-lg whitespace-nowrap cursor-pointer bg-transparent border-none flex items-center justify-center"
                style={{ color: isDark ? '#94a3b8' : '#475569' }}
                onMouseEnter={e => { (e.currentTarget).style.color = '#60a5fa'; (e.currentTarget).style.background = 'rgba(59,130,246,0.08)'; }}
                onMouseLeave={e => { (e.currentTarget).style.color = isDark ? '#94a3b8' : '#475569'; (e.currentTarget).style.background = 'transparent'; }}
              >
                {t('nav.login')}
              </button>
              <button
                onClick={() => navigate('/register')}
                className="px-4 py-2 text-sm lg:text-base font-semibold transition-all rounded-lg whitespace-nowrap cursor-pointer flex items-center justify-center"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(59,130,246,0.4)',
                  color: '#60a5fa',
                }}
                onMouseEnter={e => { (e.currentTarget).style.background = 'rgba(59,130,246,0.1)'; }}
                onMouseLeave={e => { (e.currentTarget).style.background = 'transparent'; }}
              >
                {t('nav.register')}
              </button>
              <button
                onClick={() => scrollTo('courses')}
                className="px-4 py-2 text-sm lg:text-base font-semibold transition-all rounded-lg whitespace-nowrap cursor-pointer text-white flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
                  border: '1px solid transparent',
                  boxShadow: '0 0 15px rgba(59,130,246,0.25)',
                }}
                onMouseEnter={e => { (e.currentTarget).style.boxShadow = '0 0 25px rgba(59,130,246,0.55)'; (e.currentTarget).style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { (e.currentTarget).style.boxShadow = '0 0 15px rgba(59,130,246,0.25)'; (e.currentTarget).style.transform = 'none'; }}
              >
                {t('hero.start_learning')}
              </button>
            </>
          )}
        </div>

        {/* Theme, Cart and Language Controls */}
        <div className="flex items-center gap-2 ml-auto lg:ml-2">
          {/* Cart Dropdown */}
          {student && (
            <div className="relative" onClick={e => e.stopPropagation()}>
              <button
                onClick={() => { setCartOpen(!cartOpen); setUserMenuOpen(false); }}
                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-lg text-slate-800 dark:text-white border-none bg-transparent cursor-pointer flex items-center justify-center relative"
                title={t('cart.title')}
              >
                🛒
                {items.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {items.length}
                  </span>
                )}
              </button>

              {cartOpen && (
                <div
                  className="absolute right-0 top-full mt-2 w-80 rounded-xl overflow-hidden z-[100]"
                  style={{
                    background: isDark ? 'rgba(9,15,29,0.97)' : 'rgba(255,255,255,0.98)',
                    border: isDark ? '1px solid rgba(59,130,246,0.2)' : '1px solid rgba(226,232,240,0.8)',
                    boxShadow: isDark ? '0 8px 32px rgba(0,0,0,0.4)' : '0 8px 32px rgba(0,0,0,0.12)',
                  }}
                >
                  <div className="p-3 font-bold text-sm border-b" style={{ borderColor: isDark ? 'rgba(59,130,246,0.15)' : 'rgba(226,232,240,0.8)', color: isDark ? '#fff' : '#000' }}>
                    {t('cart.title')} ({items.length})
                  </div>

                  {items.length === 0 ? (
                    <div className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
                      {t('cart.empty')}
                    </div>
                  ) : (
                    <>
                      <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                        {items.map((item) => {
                          const price = item.salePrice != null ? item.salePrice : item.price;
                          return (
                            <div key={item._id} className="p-3 flex gap-2.5 items-center hover:bg-slate-50 dark:hover:bg-slate-900/40">
                              {/* Thumbnail */}
                              <div
                                onClick={() => { navigate(`/courses/${item.slug}`); setCartOpen(false); }}
                                className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 cursor-pointer"
                                style={{ background: 'linear-gradient(135deg,#0f172a,#1e3a5f)' }}
                              >
                                {item.thumbnail ? (
                                  <img src={getImageUrl(item.thumbnail)} alt={item.title} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-500">
                                    {'</>'}
                                  </div>
                                )}
                              </div>

                              {/* Info */}
                              <div className="flex-1 min-w-0">
                                <h4
                                  onClick={() => { navigate(`/courses/${item.slug}`); setCartOpen(false); }}
                                  className="text-xs font-bold truncate cursor-pointer hover:text-blue-500"
                                  style={{ color: isDark ? '#f1f5f9' : '#1e293b' }}
                                >
                                  {item.title}
                                </h4>
                                <div className="text-xs mt-0.5 font-semibold text-blue-500">
                                  {item.isFree ? t('courses.free') : `${price.toLocaleString('vi-VN')}đ`}
                                </div>
                              </div>

                              {/* Actions */}
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={() => { setSelectedCartCourse(item); setCartOpen(false); }}
                                  className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-[10px] font-bold border-none cursor-pointer whitespace-nowrap"
                                >
                                  {t('cart.enroll')}
                                </button>
                                <button
                                  onClick={() => removeFromCart(item._id)}
                                  className="p-1 text-red-500 hover:bg-red-500/10 rounded border-none bg-transparent cursor-pointer flex items-center justify-center text-sm"
                                  title={t('cart.remove')}
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="p-3 border-t flex flex-col gap-2 bg-slate-50/50 dark:bg-slate-900/10" style={{ borderColor: isDark ? 'rgba(59,130,246,0.15)' : 'rgba(226,232,240,0.8)' }}>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-semibold text-slate-500">{t('cart.total')}</span>
                          <span className="font-extrabold text-blue-500 text-sm">
                            {items.reduce((sum, item) => sum + (item.salePrice != null ? item.salePrice : item.price), 0).toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                        <button
                          onClick={() => clearCart()}
                          className="w-full py-1.5 bg-transparent border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
                          style={{ color: isDark ? '#94a3b8' : '#475569' }}
                        >
                          {t('cart.clear')}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-lg text-slate-800 dark:text-white border-none bg-transparent cursor-pointer flex items-center justify-center"
            title={isDark ? t('common.toggle_theme_light') : t('common.toggle_theme_dark')}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          <button
            onClick={() => i18n.changeLanguage(i18n.language?.startsWith('vi') ? 'en' : 'vi')}
            className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 font-bold transition-colors text-sm text-slate-800 dark:text-white border-none bg-transparent cursor-pointer"
            title={t('nav.toggle_language', 'Toggle language')}
          >
            {i18n.language?.startsWith('vi') ? 'EN' : 'VI'}
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          className="lg:hidden ml-auto flex flex-col gap-1.5 bg-transparent border-none p-1 cursor-pointer"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {[0, 1, 2].map(i => (
            <span
              key={i}
              className="block w-6 h-0.5 transition-all duration-300"
              style={{
                background: '#94a3b8',
                transform: menuOpen
                  ? i === 0 ? 'rotate(45deg) translateY(8px)'
                  : i === 2 ? 'rotate(-45deg) translateY(-8px)'
                  : 'scaleX(0)'
                  : 'none',
                opacity: menuOpen && i === 1 ? 0 : 1,
              }}
            />
          ))}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div
          className="lg:hidden px-6 pb-6 flex flex-col gap-2 mt-2"
          style={{
            background: isDark ? 'rgba(9,15,29,0.97)' : 'rgba(255,255,255,0.97)',
            borderTop: isDark ? '1px solid rgba(59,130,246,0.15)' : '1px solid rgba(226,232,240,0.8)',
          }}
        >
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="bg-transparent border-none px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer"
              style={{ color: isDark ? '#94a3b8' : '#475569' }}
            >
              {link.label}
            </button>
          ))}

          {student ? (
            <>
              <div style={{ borderTop: '1px solid rgba(59,130,246,0.15)', margin: '4px 0' }} />
              <button
                onClick={() => { navigate('/profile'); setMenuOpen(false); }}
                className="bg-transparent border-none px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer"
                style={{ color: '#94a3b8' }}
              >
                👤 {student.fullName}
              </button>
              <button
                onClick={() => { navigate('/my-courses'); setMenuOpen(false); }}
                className="bg-transparent border-none px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer"
                style={{ color: '#94a3b8' }}
              >
                📚 {t('nav.my_courses')}
              </button>
              <button
                onClick={() => { navigate('/wishlist'); setMenuOpen(false); }}
                className="bg-transparent border-none px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer"
                style={{ color: '#94a3b8' }}
              >
                ♡ {t('nav.wishlist', 'Yêu thích')}
              </button>
              <button
                onClick={() => { navigate('/my-orders'); setMenuOpen(false); }}
                className="bg-transparent border-none px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer"
                style={{ color: '#94a3b8' }}
              >
                🧾 {t('nav.orders', 'Đơn hàng')}
              </button>
              <button
                onClick={() => { handleLogout(); setMenuOpen(false); }}
                className="bg-transparent border-none px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer"
                style={{ color: '#f87171' }}
              >
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => { navigate('/login'); setMenuOpen(false); }}
                className="bg-transparent border-none px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer"
                style={{ color: '#94a3b8' }}
              >
                {t('nav.login')}
              </button>
              <button
                onClick={() => { navigate('/register'); setMenuOpen(false); }}
                className="px-4 py-3 text-base font-medium text-left rounded-lg cursor-pointer border"
                style={{
                  background: 'transparent',
                  border: '1px solid rgba(59,130,246,0.3)',
                  color: '#60a5fa',
                }}
              >
                {t('nav.register')}
              </button>
              <button className="btn btn-primary mt-2" onClick={() => scrollTo('courses')}>
                {t('hero.start_learning')}
              </button>
            </>
          )}
        </div>
      )}

      {selectedCartCourse && (
        <EnrollModal
          open={!!selectedCartCourse}
          onClose={() => setSelectedCartCourse(null)}
          course={selectedCartCourse}
        />
      )}
    </nav>
  );
};

export default Navbar;
