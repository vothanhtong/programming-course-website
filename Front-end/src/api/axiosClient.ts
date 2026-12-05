import axios from 'axios';
import { API_ROUTES } from '../constants/apiRoutes';

// Dùng relative URL để webpack proxy tự forward /apis → localhost:5001
// Tránh CORS và network error khi gọi trực tiếp cross-origin
const BASE_URL = process.env.NODE_ENV === 'production'
  ? (process.env.API_URL as string) || ''
  : ''; // dev: dùng webpack proxy

const axiosClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
  withCredentials: true,
});

let accessToken: string | null = null;

export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

export const getAccessToken = () => accessToken;

// Attach student token on every request
axiosClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  // Add language header for i18n dynamic content
  const currentLang = localStorage.getItem('i18nextLng') || 'vi';
  config.headers['Accept-Language'] = currentLang;

  // Khi gửi FormData (upload file), xóa Content-Type để browser
  // tự đặt multipart/form-data với boundary đúng — KHÔNG được set tay
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

// Các API xác thực: lỗi 401 ở đây là lỗi nghiệp vụ (sai mật khẩu, token reset hết hạn...),
// KHÔNG phải access token hết hạn → không được gọi /refresh.
const NO_REFRESH_URLS = [
  API_ROUTES.AUTH.LOGIN, API_ROUTES.AUTH.REGISTER, API_ROUTES.AUTH.REFRESH, API_ROUTES.AUTH.LOGOUT,
  API_ROUTES.AUTH.FORGOT_PASSWORD, API_ROUTES.AUTH.RESET_PASSWORD, API_ROUTES.AUTH.CHANGE_PASSWORD,
];

// Single-flight: nhiều request cùng hết hạn chỉ gọi /refresh MỘT lần
let refreshPromise: Promise<string> | null = null;
const refreshAccessToken = (): Promise<string> => {
  if (!refreshPromise) {
    refreshPromise = (axiosClient.post(API_ROUTES.AUTH.REFRESH) as Promise<any>)
      .then((res) => { setAccessToken(res.token); return res.token as string; })
      .finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
};

axiosClient.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (!error.response) {
      // Network error — backend chưa chạy hoặc mất kết nối
      return Promise.reject({ message: 'Không thể kết nối đến server. Vui lòng thử lại.' });
    }

    const originalRequest = error.config || {};
    const url: string = originalRequest.url || '';
    const canRefresh = error.response.status === 401
      && !originalRequest._retry
      && !NO_REFRESH_URLS.some((u) => url.startsWith(u));

    if (canRefresh) {
      originalRequest._retry = true;
      const hadSession = !!accessToken;
      try {
        const token = await refreshAccessToken();
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return axiosClient(originalRequest);
      } catch {
        setAccessToken(null);
        // Phiên đăng nhập hết hạn giữa chừng → báo App xóa trạng thái đăng nhập.
        // Không tự chuyển trang: trang công khai vẫn xem được, trang riêng tư tự chuyển về /login.
        if (hadSession) window.dispatchEvent(new CustomEvent('auth:session-expired'));
      }
    }

    return Promise.reject(error.response?.data || error);
  }
);

export default axiosClient;
