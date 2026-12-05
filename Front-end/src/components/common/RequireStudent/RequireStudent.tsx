import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';

/** Bảo vệ nội dung cần đăng nhập — chuyển về /login?redirect=... nếu chưa đăng nhập */
const RequireStudent: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { student, loading } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!loading && !student) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true });
    }
  }, [loading, student, navigate, location.pathname, location.search]);

  if (loading || !student) {
    return <div className="flex justify-center py-24"><div className="w-11 h-11 premium-spinner" /></div>;
  }
  return <>{children}</>;
};

export default RequireStudent;
