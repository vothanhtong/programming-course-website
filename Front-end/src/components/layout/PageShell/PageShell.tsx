import React, { useEffect } from 'react';
import Navbar from '../Navbar/Navbar';
import Footer from '../Footer/Footer';

interface Props {
  children: React.ReactNode;
  /** Tiêu đề tab trình duyệt */
  title?: string;
  /** Tiêu đề lớn + mô tả hiển thị đầu trang */
  heading?: React.ReactNode;
  subheading?: React.ReactNode;
  /** Bỏ giới hạn chiều rộng container */
  wide?: boolean;
}

const SITE_NAME = 'Khóa Học Lập Trình';

/** Khung chuẩn cho các trang nội dung: Navbar + nội dung + Footer, hỗ trợ sáng/tối */
const PageShell: React.FC<Props> = ({ children, title, heading, subheading, wide }) => {
  useEffect(() => {
    document.title = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  }, [title]);

  return (
    <div className="page-transition min-h-screen w-full flex flex-col bg-slate-50 text-slate-900 dark:bg-[#020817] dark:text-slate-200 transition-colors duration-200">
      <Navbar />
      <main className={`flex-grow w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-16 ${wide ? '' : 'max-w-7xl'}`}>
        {(heading || subheading) && (
          <header className="mb-8">
            {heading && <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-2">{heading}</h1>}
            {subheading && <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400">{subheading}</p>}
          </header>
        )}
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default PageShell;
