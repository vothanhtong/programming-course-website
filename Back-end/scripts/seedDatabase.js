require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Models
const AdminModel = require('../src/models/account.models/admin.model').default || require('../src/models/account.models/admin.model');
const CategoryModel = require('../src/models/course.models/category.model').default || require('../src/models/course.models/category.model');
const CourseModel = require('../src/models/course.models/course.model').default || require('../src/models/course.models/course.model');
const LessonModel = require('../src/models/course.models/lesson.model').default || require('../src/models/course.models/lesson.model');
const ReviewModel = require('../src/models/course.models/review.model').default || require('../src/models/course.models/review.model');

const MONGO_URL = process.env.MONGO_URL;

// ─── DATA ────────────────────────────────────────────────────────────────────

const CATEGORIES = [
  { name: 'Lập trình Web', slug: 'lap-trinh-web', icon: '🌐', description: 'HTML, CSS, JavaScript, React, Node.js...' },
  { name: 'Mobile App', slug: 'mobile-app', icon: '📱', description: 'React Native, Flutter, iOS, Android...' },
  { name: 'Data Science', slug: 'data-science', icon: '📊', description: 'Python, Machine Learning, AI, Big Data...' },
  { name: 'DevOps & Cloud', slug: 'devops-cloud', icon: '☁️', description: 'Docker, Kubernetes, AWS, CI/CD...' },
  { name: 'UI/UX Design', slug: 'ui-ux-design', icon: '🎨', description: 'Figma, Adobe XD, Prototyping...' },
  { name: 'Cơ sở dữ liệu', slug: 'co-so-du-lieu', icon: '🗄️', description: 'SQL, MongoDB, Redis, PostgreSQL...' },
  { name: 'Lập trình Trẻ em', slug: 'lap-trinh-tre-em', icon: '🎮', description: 'Scratch, Kodu, Tynker, Code.org...' },
  { name: 'Ngôn ngữ khác', slug: 'ngon-ngu-khac', icon: '💻', description: 'C++, Java, C#, Go, Rust...' },
];

const buildCourses = (catMap) => [
  {
    title: { vi: 'React JS từ cơ bản đến nâng cao', en: 'React JS from Beginner to Advanced' },
    slug: 'react-js-co-ban-den-nang-cao',
    thumbnail: 'uploads/1781357794453-e61d911dd401.jpeg',
    shortDescription: {
      vi: 'Làm chủ React 18, Hooks, Redux Toolkit và xây dựng ứng dụng thực tế',
      en: 'Master React 18, Hooks, Redux Toolkit, and build real-world applications'
    },
    description: {
      vi: 'Khóa học React JS toàn diện nhất, từ JSX, Component, Props, State đến Hooks nâng cao, Redux Toolkit, React Query và deploy production.',
      en: 'The most comprehensive React JS course, from JSX, Components, Props, State to advanced Hooks, Redux Toolkit, React Query, and production deployment.'
    },
    price: 1299000,
    salePrice: 799000,
    category: catMap['lap-trinh-web'],
    instructor: {
      name: { vi: 'Nguyễn Văn Tuấn', en: 'Nguyen Van Tuan' },
      bio: 'Senior Frontend Engineer tại Tiki, 7 năm kinh nghiệm React'
    },
    level: 'intermediate',
    requirements: [
      { vi: 'Biết HTML/CSS cơ bản', en: 'Basic HTML/CSS knowledge' },
      { vi: 'Biết JavaScript ES6+', en: 'Basic JavaScript ES6+ knowledge' }
    ],
    outcomes: [
      { vi: 'Xây dựng SPA hoàn chỉnh', en: 'Build a complete SPA' },
      { vi: 'Sử dụng Redux Toolkit', en: 'Use Redux Toolkit' },
      { vi: 'Deploy lên Vercel/Netlify', en: 'Deploy to Vercel/Netlify' }
    ],
    tags: ['react', 'javascript', 'frontend', 'hooks'],
    totalDuration: 1800,
    isFeatured: true,
    isPublished: true,
    rating: 4.9,
    ratingCount: 312,
    enrollmentCount: 1240,
  },
  {
    title: { vi: 'Node.js & Express - Backend thực chiến', en: 'Node.js & Express - Practical Backend' },
    slug: 'nodejs-express-backend-thuc-chien',
    thumbnail: 'uploads/1781359359672-640da7cc4751.jpg',
    shortDescription: {
      vi: 'Xây dựng REST API, xác thực JWT, kết nối MongoDB và deploy lên cloud',
      en: 'Build REST APIs, JWT authentication, connect MongoDB and deploy to cloud'
    },
    description: {
      vi: 'Học Node.js từ cơ bản, xây dựng REST API với Express, xác thực JWT, upload file, gửi email, kết nối MongoDB và deploy lên Heroku/Railway.',
      en: 'Learn Node.js from scratch, build REST APIs with Express, JWT authentication, file uploading, sending emails, connecting MongoDB and deploying to Heroku/Railway.'
    },
    price: 1199000,
    salePrice: 699000,
    category: catMap['lap-trinh-web'],
    instructor: {
      name: { vi: 'Trần Minh Khoa', en: 'Tran Minh Khoa' },
      bio: 'Backend Lead tại VNG, chuyên gia Node.js & Microservices'
    },
    level: 'intermediate',
    requirements: [
      { vi: 'Biết JavaScript cơ bản', en: 'Basic JavaScript knowledge' },
      { vi: 'Hiểu HTTP/REST API', en: 'Understand HTTP/REST API' }
    ],
    outcomes: [
      { vi: 'Xây dựng REST API hoàn chỉnh', en: 'Build complete REST APIs' },
      { vi: 'Xác thực & phân quyền', en: 'Authentication & Authorization' },
      { vi: 'Deploy production', en: 'Deploy to production' }
    ],
    tags: ['nodejs', 'express', 'backend', 'mongodb', 'api'],
    totalDuration: 1500,
    isFeatured: true,
    isPublished: true,
    rating: 4.8,
    ratingCount: 256,
    enrollmentCount: 980,
  },
  {
    title: { vi: 'React Native - Lập trình App iOS & Android', en: 'React Native - iOS & Android App Development' },
    slug: 'react-native-lap-trinh-app',
    thumbnail: 'uploads/1781359375137-30a6deb74e39.jpg',
    shortDescription: {
      vi: 'Xây dựng ứng dụng di động đa nền tảng với React Native và Expo',
      en: 'Build cross-platform mobile apps with React Native and Expo'
    },
    description: {
      vi: 'Từ cài đặt môi trường đến publish app lên App Store và Google Play. Học Navigation, State Management, Camera, Maps, Push Notification...',
      en: 'From setting up the environment to publishing apps to App Store and Google Play. Learn Navigation, State Management, Camera, Maps, Push Notification...'
    },
    price: 1499000,
    salePrice: 899000,
    category: catMap['mobile-app'],
    instructor: {
      name: { vi: 'Lê Thị Hương', en: 'Le Thi Huong' },
      bio: 'Mobile Developer tại Shopee, 5 năm React Native'
    },
    level: 'intermediate',
    requirements: [
      { vi: 'Biết React JS cơ bản', en: 'Basic React JS knowledge' },
      { vi: 'Biết JavaScript ES6+', en: 'Basic JavaScript ES6+ knowledge' }
    ],
    outcomes: [
      { vi: 'Xây dựng app iOS & Android', en: 'Build iOS & Android apps' },
      { vi: 'Publish lên Store', en: 'Publish to App Store and Google Play' },
      { vi: 'Tích hợp API thực tế', en: 'Integrate real-world APIs' }
    ],
    tags: ['react-native', 'mobile', 'ios', 'android', 'expo'],
    totalDuration: 2100,
    isFeatured: true,
    isPublished: true,
    rating: 4.7,
    ratingCount: 189,
    enrollmentCount: 756,
  },
  {
    title: { vi: 'Python cho Data Science & Machine Learning', en: 'Python for Data Science & Machine Learning' },
    slug: 'python-data-science-machine-learning',
    thumbnail: 'uploads/1781359437751-9b0ae98fa82c.jpeg',
    shortDescription: {
      vi: 'Phân tích dữ liệu, trực quan hóa và xây dựng mô hình ML với Python',
      en: 'Data analysis, visualization, and building ML models with Python'
    },
    description: {
      vi: 'Học Python từ cơ bản, NumPy, Pandas, Matplotlib, Scikit-learn. Xây dựng các mô hình Machine Learning thực tế và deploy API.',
      en: 'Learn Python from scratch, NumPy, Pandas, Matplotlib, Scikit-learn. Build real-world Machine Learning models and deploy APIs.'
    },
    price: 1599000,
    salePrice: 999000,
    category: catMap['data-science'],
    instructor: {
      name: { vi: 'Phạm Quốc Hùng', en: 'Pham Quoc Hung' },
      bio: 'Data Scientist tại Grab, PhD Toán ứng dụng'
    },
    level: 'beginner',
    requirements: [
      { vi: 'Không cần kinh nghiệm lập trình', en: 'No programming experience required' },
      { vi: 'Biết toán cơ bản', en: 'Basic math knowledge' }
    ],
    outcomes: [
      { vi: 'Phân tích dữ liệu với Pandas', en: 'Analyze data with Pandas' },
      { vi: 'Xây dựng mô hình ML', en: 'Build Machine Learning models' },
      { vi: 'Trực quan hóa dữ liệu', en: 'Visualize data using libraries' }
    ],
    tags: ['python', 'data-science', 'machine-learning', 'ai'],
    totalDuration: 2400,
    isFeatured: true,
    isPublished: true,
    rating: 4.9,
    ratingCount: 421,
    enrollmentCount: 1680,
  },
  {
    title: { vi: 'Docker & Kubernetes cho Developer', en: 'Docker & Kubernetes for Developers' },
    slug: 'docker-kubernetes-cho-developer',
    thumbnail: 'uploads/1781359466364-dda1e38f8dbf.png',
    shortDescription: {
      vi: 'Container hóa ứng dụng, orchestration và CI/CD pipeline thực tế',
      en: 'Application containerization, orchestration, and real-world CI/CD pipelines'
    },
    description: {
      vi: 'Học Docker từ cơ bản, viết Dockerfile, Docker Compose, triển khai Kubernetes cluster, thiết lập CI/CD với GitHub Actions.',
      en: 'Learn Docker from scratch, write Dockerfiles, Docker Compose, deploy Kubernetes clusters, set up CI/CD with GitHub Actions.'
    },
    price: 1399000,
    salePrice: 849000,
    category: catMap['devops-cloud'],
    instructor: {
      name: { vi: 'Đỗ Văn Nam', en: 'Do Van Nam' },
      bio: 'DevOps Engineer tại FPT Software, AWS Certified'
    },
    level: 'advanced',
    requirements: [
      { vi: 'Biết Linux cơ bản', en: 'Basic Linux knowledge' },
      { vi: 'Đã có kinh nghiệm lập trình', en: 'Prior programming experience' }
    ],
    outcomes: [
      { vi: 'Container hóa ứng dụng', en: 'Containerize applications' },
      { vi: 'Deploy Kubernetes', en: 'Deploy to Kubernetes' },
      { vi: 'Thiết lập CI/CD', en: 'Set up CI/CD pipelines' }
    ],
    tags: ['docker', 'kubernetes', 'devops', 'cicd', 'aws'],
    totalDuration: 1800,
    isFeatured: false,
    isPublished: true,
    rating: 4.8,
    ratingCount: 143,
    enrollmentCount: 572,
  },
  {
    title: { vi: 'UI/UX Design với Figma - Từ 0 đến Pro', en: 'UI/UX Design with Figma - From Zero to Pro' },
    slug: 'ui-ux-design-figma',
    thumbnail: 'uploads/1781359515714-15783cc7f48b.png',
    shortDescription: {
      vi: 'Thiết kế giao diện đẹp, trải nghiệm người dùng tốt với Figma',
      en: 'Design beautiful interfaces and great user experiences with Figma'
    },
    description: {
      vi: 'Học nguyên lý thiết kế UI/UX, sử dụng Figma thành thạo, tạo prototype, design system và handoff cho developer.',
      en: 'Learn UI/UX design principles, master Figma, create interactive prototypes, design systems, and developer handoffs.'
    },
    price: 999000,
    salePrice: 599000,
    category: catMap['ui-ux-design'],
    instructor: {
      name: { vi: 'Nguyễn Thị Mai', en: 'Nguyen Thi Mai' },
      bio: 'Senior UI/UX Designer tại Zalo, 6 năm kinh nghiệm'
    },
    level: 'beginner',
    requirements: [
      { vi: 'Không cần kinh nghiệm thiết kế', en: 'No design experience required' },
      { vi: 'Có máy tính', en: 'Have a computer' }
    ],
    outcomes: [
      { vi: 'Thiết kế UI chuyên nghiệp', en: 'Design professional UIs' },
      { vi: 'Tạo prototype tương tác', en: 'Create interactive prototypes' },
      { vi: 'Xây dựng Design System', en: 'Build dynamic Design Systems' }
    ],
    tags: ['figma', 'ui', 'ux', 'design', 'prototype'],
    totalDuration: 1200,
    isFeatured: false,
    isPublished: true,
    rating: 4.7,
    ratingCount: 234,
    enrollmentCount: 934,
  },
  {
    title: { vi: 'HTML & CSS - Nền tảng lập trình Web', en: 'HTML & CSS - Web Development Foundations' },
    slug: 'html-css-nen-tang-lap-trinh-web',
    thumbnail: 'uploads/1781359580433-f87d83865e3f.png',
    shortDescription: {
      vi: 'Khóa học miễn phí dành cho người mới bắt đầu học lập trình web',
      en: 'Free course for absolute beginners starting with web development'
    },
    description: {
      vi: 'Học HTML5, CSS3 từ cơ bản nhất. Flexbox, Grid, Responsive Design, Animation. Xây dựng 5 dự án thực tế.',
      en: 'Learn HTML5, CSS3 from the absolute basics. Flexbox, Grid, Responsive Design, Animation. Build 5 real projects.'
    },
    price: 0,
    salePrice: null,
    category: catMap['lap-trinh-web'],
    instructor: {
      name: { vi: 'Nguyễn Văn Tuấn', en: 'Nguyen Van Tuan' },
      bio: 'Senior Frontend Engineer tại Tiki'
    },
    level: 'beginner',
    requirements: [
      { vi: 'Không cần kinh nghiệm', en: 'No prior experience required' }
    ],
    outcomes: [
      { vi: 'Xây dựng website tĩnh', en: 'Build static websites' },
      { vi: 'Responsive Design', en: 'Implement Responsive Design' },
      { vi: 'CSS Animation', en: 'Create CSS Animations' }
    ],
    tags: ['html', 'css', 'web', 'beginner', 'free'],
    totalDuration: 900,
    isFeatured: false,
    isPublished: true,
    isFree: true,
    rating: 4.8,
    ratingCount: 892,
    enrollmentCount: 4560,
  },
  {
    title: { vi: 'SQL & PostgreSQL - Cơ sở dữ liệu quan hệ', en: 'SQL & PostgreSQL - Relational Databases' },
    slug: 'sql-postgresql-co-so-du-lieu',
    thumbnail: 'uploads/1781359626134-0cf9a7f0b013.png',
    shortDescription: {
      vi: 'Thành thạo SQL, thiết kế database và tối ưu query với PostgreSQL',
      en: 'Master SQL, design databases, and optimize queries with PostgreSQL'
    },
    description: {
      vi: 'Học SQL từ SELECT cơ bản đến JOIN phức tạp, stored procedure, index, transaction và tối ưu hiệu năng database.',
      en: 'Learn SQL from basic SELECT queries to complex JOINs, stored procedures, indexes, transactions, and performance tuning.'
    },
    price: 899000,
    salePrice: 549000,
    category: catMap['co-so-du-lieu'],
    instructor: {
      name: { vi: 'Vũ Đức Thắng', en: 'Vu Duc Thang' },
      bio: 'Database Administrator tại Vietcombank, 10 năm kinh nghiệm'
    },
    level: 'beginner',
    requirements: [
      { vi: 'Không cần kinh nghiệm lập trình', en: 'No programming experience required' }
    ],
    outcomes: [
      { vi: 'Viết SQL thành thạo', en: 'Write proficient SQL' },
      { vi: 'Thiết kế database', en: 'Design robust databases' },
      { vi: 'Tối ưu query', en: 'Optimize slow queries' }
    ],
    tags: ['sql', 'postgresql', 'database', 'backend'],
    totalDuration: 1200,
    isFeatured: false,
    isPublished: true,
    rating: 4.6,
    ratingCount: 178,
    enrollmentCount: 712,
  },
  {
    title: { vi: 'JavaScript ES6+ - Nâng cao kỹ năng JS', en: 'JavaScript ES6+ - Advanced JS Skills' },
    slug: 'javascript-es6-nang-cao',
    thumbnail: 'uploads/1781359664920-1051be6fc59a.webp',
    shortDescription: {
      vi: 'Nắm vững JavaScript hiện đại: Async/Await, Closure, Prototype, Design Patterns',
      en: 'Master modern JavaScript: Async/Await, Closures, Prototypes, Design Patterns'
    },
    description: {
      vi: 'Đi sâu vào JavaScript: ES6+, Closure, Prototype chain, Event Loop, Async/Await, Promise, Design Patterns và các kỹ thuật tối ưu.',
      en: 'Deep dive into JavaScript: ES6+, Closures, Prototype chains, Event Loop, Async/Await, Promises, Design Patterns, and optimization.'
    },
    price: 799000,
    salePrice: 499000,
    category: catMap['lap-trinh-web'],
    instructor: {
      name: { vi: 'Trần Minh Khoa', en: 'Tran Minh Khoa' },
      bio: 'Backend Lead tại VNG'
    },
    level: 'intermediate',
    requirements: [
      { vi: 'Biết JavaScript cơ bản', en: 'Basic JavaScript knowledge' },
      { vi: 'Đã làm qua 1 dự án nhỏ', en: 'Built at least one small project' }
    ],
    outcomes: [
      { vi: 'Hiểu sâu JavaScript', en: 'Deeply understand JavaScript internals' },
      { vi: 'Viết code sạch hơn', en: 'Write cleaner code' },
      { vi: 'Debug hiệu quả', en: 'Debug code effectively' }
    ],
    tags: ['javascript', 'es6', 'async', 'frontend'],
    totalDuration: 1080,
    isFeatured: false,
    isPublished: true,
    rating: 4.8,
    ratingCount: 267,
    enrollmentCount: 1068,
  },
];

const buildLessons = (courseId, titleVi, titleEn) => [
  {
    courseId,
    title: { vi: `Giới thiệu khóa học ${titleVi}`, en: `Course Introduction: ${titleEn}` },
    order: 1,
    duration: 10,
    isFree: true,
    isPublished: true,
    description: { vi: 'Tổng quan nội dung và lộ trình học', en: 'Overview of content and learning path' }
  },
  {
    courseId,
    title: { vi: 'Cài đặt môi trường phát triển', en: 'Setting Up the Development Environment' },
    order: 2,
    duration: 15,
    isFree: true,
    isPublished: true,
    description: { vi: 'Hướng dẫn cài đặt các công cụ cần thiết', en: 'Instructions for installing necessary tools' }
  },
  {
    courseId,
    title: { vi: 'Bài 1: Khái niệm cơ bản', en: 'Lesson 1: Basic Concepts' },
    order: 3,
    duration: 25,
    isFree: false,
    isPublished: true,
    description: { vi: 'Học các khái niệm cơ bản đầu tiên', en: 'Learn the very first basic concepts' }
  },
  {
    courseId,
    title: { vi: 'Bài 2: Thực hành cơ bản', en: 'Lesson 2: Basic Practice' },
    order: 4,
    duration: 30,
    isFree: false,
    isPublished: true,
    description: { vi: 'Thực hành các kiến thức đã học', en: 'Practice what you have learned' }
  },
  {
    courseId,
    title: { vi: 'Bài 3: Nâng cao', en: 'Lesson 3: Advanced Concepts' },
    order: 5,
    duration: 35,
    isFree: false,
    isPublished: true,
    description: { vi: 'Các chủ đề và kỹ thuật nâng cao', en: 'Advanced topics and techniques' }
  },
  {
    courseId,
    title: { vi: 'Bài 4: Dự án thực tế', en: 'Lesson 4: Real-world Project' },
    order: 6,
    duration: 45,
    isFree: false,
    isPublished: true,
    description: { vi: 'Xây dựng dự án thực tế hoàn chỉnh', en: 'Build a complete real-world project' }
  },
  {
    courseId,
    title: { vi: 'Bài 5: Tổng kết & Q&A', en: 'Lesson 5: Summary & Q&A' },
    order: 7,
    duration: 20,
    isFree: false,
    isPublished: true,
    description: { vi: 'Tổng kết khóa học và giải đáp thắc mắc', en: 'Course summary and answering questions' }
  },
];

const REVIEWS = [
  { studentName: 'Nguyễn Minh Tuấn', rating: 5, comment: 'Khóa học rất hay, giảng viên nhiệt tình. Tôi đã tìm được việc sau 3 tháng học!', isApproved: true },
  { studentName: 'Trần Thị Lan', rating: 5, comment: 'Nội dung thực chiến, sát với yêu cầu thực tế của doanh nghiệp. Rất đáng tiền!', isApproved: true },
  { studentName: 'Lê Văn Hùng', rating: 4, comment: 'Học xong có thể làm được ngay. Chỉ mong có thêm bài tập thực hành.', isApproved: true },
  { studentName: 'Phạm Thu Hà', rating: 5, comment: 'Giảng viên giải thích rất dễ hiểu. Cộng đồng hỗ trợ nhiệt tình.', isApproved: true },
  { studentName: 'Đỗ Quang Vinh', rating: 5, comment: 'Đây là khóa học tốt nhất tôi từng học. Xứng đáng 5 sao!', isApproved: true },
];

// ─── SEED ────────────────────────────────────────────────────────────────────

const seed = async () => {
  try {
    console.log('\n🔌 Đang kết nối MongoDB Atlas...');
    await mongoose.connect(MONGO_URL, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });
    console.log('✅ Kết nối thành công!\n');

    // Xóa dữ liệu cũ
    console.log('🗑️  Xóa dữ liệu cũ...');
    await AdminModel.deleteMany({});
    await CategoryModel.deleteMany({});
    await CourseModel.deleteMany({});
    await LessonModel.deleteMany({});
    await ReviewModel.deleteMany({});

    try {
      await CourseModel.collection.dropIndexes();
    } catch (e) { }
    await CourseModel.syncIndexes();

    console.log('✅ Đã xóa dữ liệu cũ\n');

    // 1. Tạo Admin
    console.log('👤 Tạo tài khoản admin...');
    await AdminModel.create({
      userName: 'admin',
      password: 'Admin@123',
      email: 'admin@highsky.vn',
      fullName: 'Admin Khóa Lập Trình',
      phone: '0912345678',
    });
    console.log('   ✅ admin / Admin@123\n');

    // 2. Tạo Categories
    console.log('📂 Tạo danh mục khóa học...');
    const createdCats = await CategoryModel.insertMany(CATEGORIES);
    const catMap = {};
    createdCats.forEach((c) => { catMap[c.slug] = c._id; });
    console.log(`   ✅ ${createdCats.length} danh mục\n`);

    // 3. Tạo Courses
    console.log('📚 Tạo khóa học...');
    const coursesData = buildCourses(catMap);
    const createdCourses = await CourseModel.insertMany(coursesData);
    console.log(`   ✅ ${createdCourses.length} khóa học\n`);

    // 4. Tạo Lessons cho mỗi khóa học
    console.log('📖 Tạo bài học...');
    let totalLessons = 0;
    for (const course of createdCourses) {
      const titleVi = course.title.vi;
      const titleEn = course.title.en;
      const lessons = buildLessons(course._id, titleVi, titleEn);
      await LessonModel.insertMany(lessons);
      await CourseModel.updateOne({ _id: course._id }, { totalLessons: lessons.length });
      totalLessons += lessons.length;
    }
    console.log(`   ✅ ${totalLessons} bài học\n`);

    // 5. Đánh giá tạm thời bị ẩn theo yêu cầu
    let totalReviews = 0;

    // ─── Tổng kết ───────────────────────────────────────────────────────────
    console.log('═'.repeat(50));
    console.log('🎉 SEED DATABASE THÀNH CÔNG!');
    console.log('═'.repeat(50));
    console.log(`📊 Database: highsky_db`);
    console.log(`👤 Admin:    admin / Admin@123`);
    console.log(`📂 Danh mục: ${createdCats.length}`);
    console.log(`📚 Khóa học: ${createdCourses.length}`);
    console.log(`📖 Bài học:  ${totalLessons}`);
    console.log(`⭐ Đánh giá: ${totalReviews}`);
    console.log('═'.repeat(50));
    console.log('\n⚠️  Nhớ đổi mật khẩu admin sau khi đăng nhập lần đầu!\n');

  } catch (err) {
    console.error('\n❌ Lỗi:', err.message);
    if (err.message.includes('ENOTFOUND') || err.message.includes('connect')) {
      console.error('   → Kiểm tra lại connection string trong .env');
    }
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
