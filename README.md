# 🚀 Khóa Học Lập Trình — Nền tảng học lập trình trực tuyến (Full-Stack)

Nền tảng bán và học khóa học lập trình trực tuyến hoàn chỉnh: **website học viên** (xem khóa học, mua, học video, theo dõi tiến độ, làm trắc nghiệm, nhận chứng chỉ), **trang quản trị** (quản lý khóa học, bài học, học viên, đơn hàng, đánh giá, tin nhắn, thống kê) và **REST API** bảo mật. Hỗ trợ song ngữ **Tiếng Việt / English** và giao diện **Sáng / Tối**.

---

## 📑 Mục lục

1. [Tính năng](#-tính-năng)
2. [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
3. [Kiến trúc & cấu trúc thư mục](#-kiến-trúc--cấu-trúc-thư-mục)
4. [Cài đặt & chạy local](#-cài-đặt--chạy-local)
5. [Biến môi trường](#-biến-môi-trường)
6. [Danh sách API](#-danh-sách-api)
7. [Kiểm thử](#-kiểm-thử)
8. [Triển khai (Deploy)](#-triển-khai-deploy)

---

## ✨ Tính năng

### 👨‍🎓 Học viên (Website)

| Nhóm | Tính năng |
|---|---|
| **Khám phá** | Trang chủ (Hero, khóa học nổi bật, liên hệ) · Trang **Tất cả khóa học** `/courses` với tìm kiếm, lọc theo danh mục / cấp độ / học phí, sắp xếp (mới nhất, phổ biến, đánh giá, giá), phân trang — trạng thái lọc đồng bộ lên URL để chia sẻ được |
| **Chi tiết khóa học** | Mô tả, kết quả đầu ra, yêu cầu, giảng viên, giáo trình, trắc nghiệm, **đánh giá & điểm trung bình** · Nút **Học thử miễn phí** · **Yêu thích ♡** · Nút **Vào học** khi đã sở hữu |
| **Mua khóa học** | Đăng ký khóa miễn phí (kích hoạt ngay) · Khóa trả phí qua **cổng thanh toán giả lập** (mô phỏng VNPay/MoMo, xác nhận bằng IPN có ký JWT) · Giỏ hàng |
| **Học tập** `/learn/:slug` | Trình phát video (YouTube / Vimeo / MP4) · Danh sách bài học dạng sidebar (drawer trên mobile) · Đánh dấu hoàn thành / tự hoàn thành khi xem hết video MP4 · Bài trước / bài tiếp · Thanh tiến độ % · Tài liệu đính kèm · Trắc nghiệm · Viết đánh giá |
| **Chứng chỉ** `/certificate/:code` | Tự cấp khi hoàn thành 100% · Có mã xác thực và **link công khai** để chia sẻ · In / lưu PDF |
| **Tài khoản** | Đăng ký, đăng nhập (JWT + refresh token cookie HttpOnly), quên / đặt lại mật khẩu qua email · Hồ sơ cá nhân, ảnh đại diện, đổi mật khẩu |
| **Khu vực cá nhân** | **Khóa học của tôi** (lọc đang học / hoàn thành, tiếp tục học, chứng chỉ) · **Yêu thích** · **Lịch sử đơn hàng** (trạng thái thanh toán, thanh toán lại đơn chờ) |
| **Trang thông tin** | Về chúng tôi · FAQ · Điều khoản sử dụng (có chính sách hoàn tiền) · Chính sách bảo mật · Trang lỗi 401/403/404/500 |
| **Trải nghiệm** | Song ngữ VI/EN · Dark/Light mode · Responsive mobile · Skeleton loading · Lazy-load từng trang · Nút liên hệ nổi (chat với admin) |

### 🛡 Quản trị viên (`/admin`)

- **Tổng quan**: thống kê doanh thu, học viên, đăng ký theo tháng (biểu đồ Recharts).
- **Khóa học**: thêm / sửa / xóa, song ngữ, upload ảnh bìa, giá & giá khuyến mãi, nổi bật, xuất bản.
- **Bài học**: chọn khóa học → thêm / sửa / xóa bài, link video, thời lượng, thứ tự, cho học thử, bật/tắt xuất bản, **tài liệu đính kèm**. Tổng số bài & thời lượng khóa học tự cập nhật.
- **Trắc nghiệm**: tạo bộ câu hỏi, điểm đạt.
- **Học viên**: tạo, sửa, xóa, đặt lại mật khẩu, cấp / thu hồi khóa học.
- **Đăng ký / Đơn hàng**: duyệt thanh toán (pending → paid tự mở khóa khóa học + gửi email).
- **Đánh giá**: duyệt / xóa — điểm rating khóa học tự tính lại.
- **Danh mục**, **Tin nhắn liên hệ** (trả lời), **Hồ sơ admin**.

### ⚙️ Backend

- REST API theo kiến trúc **Route → Controller → Service → Model**.
- Bảo mật: Helmet (CSP), CORS whitelist, rate-limit (toàn cục + riêng cho đăng nhập, reset mật khẩu, tin nhắn), chống NoSQL injection, validate bằng Zod, bcrypt, JWT tách riêng admin / học viên, refresh token HttpOnly cookie.
- Nội dung đa ngôn ngữ `{ vi, en }` trong DB, trả về theo header `Accept-Language`.
- Transaction MongoDB cho các thao tác ghi nhiều collection (đăng ký, thanh toán, xóa khóa học).
- Email tự động (Nodemailer): xác nhận đăng ký, duyệt thanh toán, quên mật khẩu.
- Log bằng Winston + Morgan, nén gzip, cache thống kê admin.

---

## 🧰 Công nghệ sử dụng

### Frontend — `Front-end/` (website học viên + trang admin trong cùng 1 ứng dụng)

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| **React** | 18 | Thư viện UI |
| **TypeScript** | 6 | Kiểu tĩnh cho website học viên |
| **React Router** | 7 | Định tuyến SPA, lazy-load theo trang |
| **Tailwind CSS** | 3 | Styling, dark mode (`class`) |
| **Ant Design** + `@ant-design/icons` | 6 | Bộ component cho trang admin, toast thông báo |
| **Zustand** | 5 | Quản lý state (đăng nhập, giỏ hàng, wishlist) |
| **Axios** | 1 | Gọi API, interceptor tự refresh token |
| **i18next / react-i18next** | 26 / 17 | Đa ngôn ngữ VI / EN |
| **Recharts** | 3 | Biểu đồ thống kê admin |
| **Day.js** | 1 | Xử lý ngày giờ |
| **Webpack 5** + Babel | 5 | Đóng gói, dev server có proxy `/apis` → backend |
| **PostCSS / Autoprefixer** | — | Xử lý CSS |

### Backend — `Back-end/`

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| **Node.js** | ≥ 20 | Runtime |
| **Express** | 5 | Web framework |
| **TypeScript** + ts-node | 6 | Ngôn ngữ / chạy dev |
| **MongoDB** + **Mongoose** | 8 | Cơ sở dữ liệu & ODM (cần replica set cho transaction — MongoDB Atlas có sẵn) |
| **jsonwebtoken** | 9 | Access / refresh token, token thanh toán |
| **bcryptjs** | 3 | Mã hóa mật khẩu |
| **Zod** | 4 | Validate dữ liệu đầu vào |
| **Helmet**, **cors**, **express-rate-limit**, **cookie-parser**, **compression** | — | Bảo mật & hiệu năng |
| **Multer** | 2 | Upload ảnh (avatar, ảnh bìa) |
| **Nodemailer** | 6 | Gửi email SMTP |
| **Winston** + **Morgan** | 3 / 1 | Logging |
| **Vitest** | 2 | Unit test |
| **Nodemon** | 3 | Tự reload khi dev |

### Hạ tầng gợi ý

- **MongoDB Atlas** (database) · **Render** (backend) · **Vercel** (frontend) · **Gmail SMTP** (email).

---

## 🏗 Kiến trúc & cấu trúc thư mục

```
Trình duyệt ──► Front-end (React SPA, :8080)
                 ├── /            website học viên
                 └── /admin/*     trang quản trị (Ant Design, lazy-load)
                        │  /apis/*  (dev: webpack proxy)
                        ▼
                Back-end (Express API, :5001) ──► MongoDB
                        └── Nodemailer ──► SMTP
```

```
.
├── Back-end/
│   ├── scripts/seedDatabase.js      # Tạo dữ liệu mẫu (XÓA dữ liệu cũ!)
│   └── src/
│       ├── app.ts / server.ts       # Cấu hình Express & khởi động
│       ├── routes/index.ts          # Gắn các router vào /apis
│       ├── apis/                    # Định nghĩa route theo module
│       ├── controllers/             # Xử lý request/response
│       ├── services/                # Nghiệp vụ (course, enrollment, learning, payment, ...)
│       ├── models/                  # Mongoose schema
│       ├── middlewares/             # auth, validate, rate-limit, sanitize, lang, error
│       ├── validators/              # Zod schema
│       ├── helpers/ utils/          # localize, mailer, cache, validators
│       └── config/                  # db, jwt, logger
└── Front-end/
    └── src/
        ├── pages/                   # Home, Courses, CourseDetail, Learn, Certificate,
        │                            # Wishlist, Orders, Dashboard, Profile, Auth, Static, NotFound
        ├── components/              # layout (Navbar, Footer, PageShell), ui, common
        ├── admin/                   # Trang quản trị: pages, api, layout, theme
        ├── api/                     # Axios client & các API module
        ├── store/                   # Zustand stores
        ├── locales/                 # vi.json, en.json
        └── contexts/ styles/ utils/ types/
```

---

## 💻 Cài đặt & chạy local

**Yêu cầu:** Node.js ≥ 20, một MongoDB có hỗ trợ transaction (MongoDB Atlas miễn phí, hoặc MongoDB local chạy replica set).

```bash
# 1. Backend
cd Back-end
npm install
cp .env.example .env        # rồi điền MONGO_URL, JWT_*, SMTP_* ...
npm run seed                # (tùy chọn) tạo dữ liệu mẫu — CẢNH BÁO: xóa toàn bộ dữ liệu cũ trong DB
npm run dev                 # http://localhost:5001  (health: /health)

# 2. Frontend (terminal khác)
cd Front-end
npm install
npm run dev                 # http://localhost:8080
```

- Website học viên: <http://localhost:8080>
- Trang quản trị: <http://localhost:8080/admin> — tài khoản seed: `admin` / `Admin@123` (**đổi ngay sau khi đăng nhập**).

<details>
<summary>Chạy MongoDB local dạng replica set (nếu không dùng Atlas)</summary>

```bash
mongod --replSet rs0 --dbpath ./data --port 27017
mongosh --eval "rs.initiate()"
# MONGO_URL=mongodb://127.0.0.1:27017/khoa_hoc?replicaSet=rs0
```
</details>

### Scripts

| Thư mục | Lệnh | Mô tả |
|---|---|---|
| Back-end | `npm run dev` | Chạy dev (nodemon + ts-node) |
| Back-end | `npm run build` / `npm start` | Biên dịch TypeScript / chạy bản build |
| Back-end | `npm test` / `npm run test:coverage` | Unit test (Vitest) |
| Back-end | `npm run seed` | Tạo dữ liệu mẫu |
| Front-end | `npm run dev` | Dev server có hot reload |
| Front-end | `npm run build` | Build production vào `dist/` |
| Front-end | `npm run type-check` | Kiểm tra TypeScript |

---

## 🔐 Biến môi trường

### `Back-end/.env`

| Biến | Bắt buộc | Mô tả |
|---|---|---|
| `PORT` | | Cổng server (mặc định `5001`) |
| `MONGO_URL` | ✅ | Chuỗi kết nối MongoDB |
| `JWT_STUDENT_SECRET` | ✅ | Khóa ký token học viên |
| `JWT_ADMIN_SECRET` | ✅ | Khóa ký token admin |
| `JWT_ISS` | | Issuer của JWT |
| `PAYMENT_SECRET` | ✅ (prod) | Khóa ký token thanh toán giả lập |
| `CLIENT_URL`, `FRONTEND_URL` | ✅ (prod) | Domain frontend (CORS, link trong email, URL thanh toán) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` | | Gửi email (Gmail: dùng App Password) |
| `NODE_ENV` | | `development` / `production` |

### `Front-end/.env`

| Biến | Mô tả |
|---|---|
| `API_URL` | URL backend khi build production (dev dùng proxy nên để trống) |

---

## 🔌 Danh sách API

Tất cả có tiền tố `/apis`. 🔒 = cần token học viên, 🛡 = cần token admin.

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/auth/register` · `/auth/login` · `/auth/logout` · `/auth/refresh` | Xác thực học viên |
| POST | `/auth/forgot-password` · `/auth/reset-password` | Quên / đặt lại mật khẩu |
| GET / PUT | `/auth/me` 🔒 · `/auth/profile` 🔒 · `/auth/change-password` 🔒 | Hồ sơ |
| GET | `/auth/wishlist` 🔒 | Danh sách yêu thích |
| POST | `/auth/wishlist/:courseId` 🔒 | Thêm / bỏ yêu thích (toggle) |
| GET | `/courses?search&category&level&price=free\|paid&sort=newest\|popular\|rating\|price_asc\|price_desc&page&perPage` | Danh sách khóa học |
| GET | `/courses/featured` · `/courses/:slug` | Nổi bật · Chi tiết |
| GET | `/courses/:slug/learn` | Nội dung học (video chỉ mở khi đã đăng ký hoặc bài học thử) |
| POST | `/courses/enroll` | Đăng ký khóa học |
| POST | `/courses/review` 🔒 | Đánh giá (phải đã đăng ký; mỗi người 1 đánh giá / khóa) |
| GET | `/categories` | Danh mục |
| GET | `/progress/my-courses` 🔒 · `/progress/stats` 🔒 · `/progress/my-enrollments` 🔒 | Khóa học của tôi · Thống kê · Lịch sử đơn |
| PUT | `/progress/course/:courseId/lesson/:lessonId` 🔒 | Cập nhật tiến độ bài học |
| GET | `/certificates/:code` | Xác thực chứng chỉ (công khai) |
| GET / POST | `/quizzes/course/:courseId` · `/quizzes/:id` · `/quizzes/:id/submit` 🔒 · `/quizzes/history` 🔒 | Trắc nghiệm |
| POST | `/payment/create-url` · `/payment/mock-ipn` | Thanh toán giả lập |
| POST | `/messages` · GET `/messages/by-email` 🔒 | Liên hệ |
| POST | `/upload/image` 🛡 · `/upload/student-avatar` 🔒 · `/upload/admin-avatar` 🛡 | Upload ảnh |
| * | `/admin/*` 🛡 | Đăng nhập admin, thống kê, CRUD khóa học / bài học / danh mục / đăng ký / đánh giá / học viên / tin nhắn |
| * | `/quizzes/admin/*` 🛡 | CRUD trắc nghiệm |

---

## 🧪 Kiểm thử

```bash
cd Back-end && npm test          # unit test controller, middleware, mailer, helper
cd Front-end && npm run type-check
```

---

## 🚀 Triển khai (Deploy)

### 1. Database — MongoDB Atlas
1. Tạo cluster miễn phí (M0) tại [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Network Access** → thêm IP `0.0.0.0/0` (hoặc IP của server).
3. Lấy chuỗi kết nối làm `MONGO_URL`.

### 2. Backend — Render.com
1. **New → Web Service**, chọn repository, **Root Directory**: `Back-end`.
2. Build command: `npm install && npm run build` · Start command: `npm start`.
3. Khai báo các biến môi trường ở bảng trên (`NODE_ENV=production`, `CLIENT_URL`/`FRONTEND_URL` = domain Vercel).

> ⚠️ Ảnh upload được lưu ở thư mục `uploads/` trên server — trên Render gói free ổ đĩa không bền vững, nên gắn Persistent Disk hoặc chuyển sang dịch vụ lưu trữ (Cloudinary, S3) khi chạy thật.

### 3. Frontend + Admin — Vercel
1. **Add New → Project**, **Root Directory**: `Front-end`, Framework Preset: `Other` (đã có `vercel.json` xử lý route SPA).
2. Biến môi trường: `API_URL` = URL backend trên Render.
3. Deploy — trang admin có sẵn tại `https://<domain>/admin`.

### Lưu ý khi đưa vào vận hành thật
- Cổng thanh toán hiện là **giả lập**: thay `payment.service.ts` bằng tích hợp VNPay / MoMo thật (kiểm tra chữ ký IPN của cổng).
- Đổi mật khẩu admin mặc định và dùng secret ngẫu nhiên, đủ dài cho mọi biến `*_SECRET`.
