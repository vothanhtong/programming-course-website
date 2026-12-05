import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, useNavigate, Navigate, useLocation } from 'react-router-dom';
import FloatingContact from './components/ui/FloatingContact/FloatingContact';
import { useAuthStore } from './store/useAuthStore';
import { useTranslation } from 'react-i18next';

// Route-level code splitting — each page loads only when navigated to
const HomePage          = lazy(() => import('./pages/HomePage/HomePage'));
const LoginPage         = lazy(() => import('./pages/Auth/LoginPage'));
const RegisterPage      = lazy(() => import('./pages/Auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/Auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./pages/Auth/ResetPasswordPage'));
const ProfilePage       = lazy(() => import('./pages/Profile/ProfilePage'));
const CourseDetail      = lazy(() => import('./pages/CourseDetail/CourseDetail'));
const StudentDashboard  = lazy(() => import('./pages/Dashboard/StudentDashboard'));
const MyCoursesPage     = lazy(() => import('./pages/Dashboard/MyCoursesPage'));
const MockPaymentGateway= lazy(() => import('./pages/MockPaymentGateway'));
const PaymentResult     = lazy(() => import('./pages/PaymentResult'));
const NotFoundPage      = lazy(() => import('./pages/NotFound/NotFoundPage'));
const UnauthorizedPage  = lazy(() => import('./pages/NotFound/UnauthorizedPage'));
const ForbiddenPage     = lazy(() => import('./pages/NotFound/ForbiddenPage'));
const ServerErrorPage   = lazy(() => import('./pages/NotFound/ServerErrorPage'));
const CoursesPage       = lazy(() => import('./pages/Courses/CoursesPage'));
const LearnPage         = lazy(() => import('./pages/Learn/LearnPage'));
const WishlistPage      = lazy(() => import('./pages/Wishlist/WishlistPage'));
const MyOrdersPage      = lazy(() => import('./pages/Orders/MyOrdersPage'));
const CertificatePage   = lazy(() => import('./pages/Certificate/CertificatePage'));
const AboutPage         = lazy(() => import('./pages/Static/AboutPage'));
const FaqPage           = lazy(() => import('./pages/Static/FaqPage'));
const LegalPage         = lazy(() => import('./pages/Static/LegalPage'));

// Admin Dashboard
const AdminApp          = lazy(() => import('./admin/AdminApp'));

// Responsive full-screen fallback shown during chunk load (supports light/dark theme)
const PageLoader: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#090f1d] transition-colors duration-200">
    <div className="flex flex-col items-center gap-3">
      <div className="w-11 h-11 premium-spinner" />
      <span className="text-xs font-bold tracking-widest text-slate-500 dark:text-slate-400 animate-pulse mt-2">ĐANG TẢI...</span>
    </div>
  </div>
);

const App: React.FC = () => {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { i18n } = useTranslation();
  const [isTranslating, setIsTranslating] = useState(false);

  // Show a premium transition overlay when switching languages to cover rendering/fetching delays
  useEffect(() => {
    // Skip on first load to let initial-loader handle it
    const isFirstLoad = !sessionStorage.getItem('app_loaded');
    if (isFirstLoad) {
      sessionStorage.setItem('app_loaded', 'true');
      return;
    }

    setIsTranslating(true);
    const timer = setTimeout(() => {
      setIsTranslating(false);
    }, 600);
    return () => clearTimeout(timer);
  }, [i18n.language]);

  // Smoothly fade out and remove the initial HTML loading screen on application mount
  useEffect(() => {
    const loader = document.getElementById('initial-loader');
    if (loader) {
      loader.style.opacity = '0';
      const timer = setTimeout(() => {
        loader.remove();
      }, 350); // Matches CSS opacity transition duration
      return () => clearTimeout(timer);
    }
  }, []);

  // Tự động cuộn lên đầu trang khi thay đổi route (SPA scroll restoration)
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // BUG-13 FIX: Lắng nghe CustomEvent 'auth:unauthorized' từ axiosClient
  // Dùng React Router navigate() thay vì window.location.href — giữ SPA experience
  useEffect(() => {
    const handleUnauthorized = (e: Event) => {
      const detail = (e as CustomEvent<{ redirectTo: string }>).detail;
      navigate(detail.redirectTo, { replace: true });
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, [navigate]);

  return (
    <>
    {!pathname.startsWith('/learn/') && !pathname.startsWith('/admin') && <FloatingContact />}
    
    {isTranslating && (
      <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] transition-opacity duration-300 pointer-events-none">
        <div className="flex flex-col items-center gap-3 px-6 py-5 rounded-2xl bg-[#090f1d]/90 border border-blue-500/20 shadow-2xl animate-fade-in">
          <div className="w-9 h-9 premium-spinner" />
          <span className="text-xs font-bold tracking-widest text-slate-300 uppercase mt-2">
            {i18n.language?.startsWith('vi') ? 'Đang dịch thuật...' : 'Translating...'}
          </span>
        </div>
      </div>
    )}

    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/"                element={<HomePage />} />
        <Route path="/login"           element={<LoginPage />} />
        <Route path="/register"        element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password"  element={<ResetPasswordPage />} />
        <Route path="/profile"         element={<ProfilePage />} />
        <Route path="/courses"         element={<CoursesPage />} />
        <Route path="/courses/:slug"   element={<CourseDetail />} />
        <Route path="/learn/:slug"     element={<LearnPage />} />
        <Route path="/wishlist"        element={<WishlistPage />} />
        <Route path="/my-orders"       element={<MyOrdersPage />} />
        <Route path="/certificate/:code" element={<CertificatePage />} />
        <Route path="/about"           element={<AboutPage />} />
        <Route path="/faq"             element={<FaqPage />} />
        <Route path="/terms"           element={<LegalPage kind="terms" />} />
        <Route path="/privacy"         element={<LegalPage kind="privacy" />} />
        <Route path="/dashboard"       element={<Navigate to="/my-courses" replace />} />
        <Route path="/my-courses"      element={<MyCoursesPage />} />
        <Route path="/mock-payment"    element={<MockPaymentGateway />} />
        <Route path="/payment-result"  element={<PaymentResult />} />
        
        {/* Admin Route */}
        <Route path="/admin/*"         element={<AdminApp />} />
        
        {/* Error Pages */}
        <Route path="/401"             element={<UnauthorizedPage />} />
        <Route path="/403"             element={<ForbiddenPage />} />
        <Route path="/500"             element={<ServerErrorPage />} />
        <Route path="*"                element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  </>
  );
};

export default App;
