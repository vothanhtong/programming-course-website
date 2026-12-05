/**
 * Shared utility functions
 */

/**
 * Convert Vietnamese string to URL-friendly slug
 * @param title - The title to convert
 * @returns URL-friendly slug
 */
export const makeSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/đ/g, 'd') // Handle Vietnamese 'đ' before normalize
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim();
};

/**
 * Format duration in minutes to human-readable string
 * @param minutes - Duration in minutes
 * @returns Formatted duration string (e.g., "1h 30p", "45 phút")
 */
export const formatDuration = (minutes: number): string => {
  if (minutes < 60) return `${minutes} phút`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}p` : `${h} giờ`;
};

/**
 * Format price to Vietnamese currency
 * @param price - Price in VND
 * @returns Formatted price string (e.g., "1.000.000đ")
 */
/** SĐT hợp lệ: 9–15 chữ số, cho phép +, khoảng trắng, . - ( ). Để trống = hợp lệ. Khớp với backend. */
export const isValidPhone = (val?: string | null): boolean => {
  const v = (val || '').trim();
  if (!v) return true;
  const digits = v.replace(/\D/g, '');
  return /^\+?[\d\s.\-()]{9,20}$/.test(v) && digits.length >= 9 && digits.length <= 15;
};

export const formatPrice = (price: number): string => {
  return `${price.toLocaleString('vi-VN')}đ`;
};

/**
 * Truncate text to specified length with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length
 * @returns Truncated text
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

/**
 * Debounce function to limit execution rate
 * @param func - Function to debounce
 * @param wait - Wait time in milliseconds
 * @returns Debounced function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Get absolute image URL for local uploads on production
 * @param path - Image path (relative or absolute)
 * @returns Corrected image URL
 */
export const getImageUrl = (path: string | undefined | null): string => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const baseUrl = process.env.NODE_ENV === 'production'
    ? (process.env.API_URL || '').replace(/\/$/, '')
    : '';
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${cleanPath}`;
};

