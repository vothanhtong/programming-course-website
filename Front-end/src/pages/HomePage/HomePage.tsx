import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar/Navbar';
import Hero from '../../components/ui/Hero/Hero';
import Features from '../../components/ui/Features/Features';
import CoursesSection from '../../components/ui/CoursesSection/CoursesSection';
import Contact from '../../components/ui/Contact/Contact';
import Footer from '../../components/layout/Footer/Footer';

const HomePage: React.FC = () => {
  const { hash } = useLocation();

  // Hỗ trợ link dạng /#contact, /#courses từ các trang khác
  useEffect(() => {
    document.title = 'Khóa Học Lập Trình';
    if (!hash) return;
    const id = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 300);
    return () => clearTimeout(id);
  }, [hash]);

  return (
    <>
      <Navbar />
      <main className="page-transition">
        <Hero />
        <Features />
        <CoursesSection />
        <Contact />
      </main>
      <Footer />
    </>
  );
};

export default HomePage;
