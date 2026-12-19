# LearnX - Enterprise Full-Stack MERN Learning Management System (LMS)

A production-ready Learning Management System web application built from scratch using the **MERN** stack (MongoDB, Express.js, React.js, Node.js) with Tailwind CSS, Redux Toolkit, Cloudinary video streaming, and Razorpay payment integration in INR.

---

## 🏗️ Architecture & Tech Stack

### Frontend (`/client`)
* **Framework**: React 18 (Vite)
* **Styling**: Tailwind CSS with custom brand palette
* **State Management**: Redux Toolkit (`authSlice`, `courseSlice`, `progressSlice`)
* **Routing**: React Router DOM v7 with role-based `ProtectedRoute` guards
* **HTTP Client**: Axios with automatic JWT refresh token interceptor queue & `withCredentials: true`
* **Icons**: Lucide React

### Backend (`/server`)
* **Runtime & Framework**: Node.js v24+, Express.js (ES Modules)
* **Database & ODM**: MongoDB with Mongoose (Indexing, compound unique constraints, validation, cascading hooks)
* **Authentication & RBAC**: JWT with secure HTTP-only cookies (`accessToken` & `refreshToken` rotation), Bcrypt (cost factor 12)
* **Security & Reliability**: Helmet HTTP headers, CORS with credential handling, DoS Rate Limiting, Centralized Error Handler
* **Media Delivery**: Cloudinary SDK (Direct memory buffer upload stream for 1080p video lectures, 16:9 thumbnails, and PDF study notes)
* **Payments**: Razorpay Payment Gateway (INR checkout with HMAC-SHA256 cryptographic signature verification)
* **Certifications**: PDFKit vector landscape A4 certificate generator with unique verification IDs

---

## 📁 Monorepo Workspace Structure

```text
c:\Project\
├── client/                               # Frontend (React 18 + Vite + Tailwind + Redux Toolkit)
│   ├── src/
│   │   ├── api/                          # Axios instance & API service modules
│   │   ├── app/                          # Redux Toolkit store setup
│   │   ├── components/                   # Navbar, Footer, and atomic UI components
│   │   ├── features/                     # Auth, Course, Progress Redux slices
│   │   ├── layouts/                      # MainLayout & DashboardLayout (Sidebar)
│   │   ├── pages/                        # Home, Catalog, Details, Player, Dashboards
│   │   └── routes/                       # AppRoutes & ProtectedRoute (RBAC Guard)
│   └── vite.config.js
│
├── server/                               # Backend (Node.js + Express.js + Mongoose)
│   ├── src/
│   │   ├── config/                       # MongoDB, Cloudinary, Razorpay configs
│   │   ├── controllers/                  # Auth, User, Course, Section, Lecture, Order, Progress, Admin
│   │   ├── middlewares/                  # JWT verify, RBAC authorizeRoles, Multer memory, Error handler
│   │   ├── models/                       # User, Course, Section, Lecture, Progress, Order, Review
│   │   ├── routes/                       # Master REST aggregator (/api/v1)
│   │   ├── services/                     # Cloudinary streaming, PDFKit certificate generator
│   │   └── server.js                     # HTTP server startup with graceful shutdown
│   └── .env.example
```

---

## 🚀 Getting Started

### 1. Environment Configuration

Copy the sample environment in `server/.env.example` to `server/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# MongoDB Connection
MONGO_URI=mongodb://127.0.0.1:27017/lms_db

# JWT Secrets
JWT_ACCESS_SECRET=your_jwt_access_secret_key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
JWT_REFRESH_EXPIRY=7d

# Cloudinary Credentials
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Razorpay Credentials
RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret
```

### 2. Launch Backend Server

```bash
cd server
npm install
npm run dev
```

*The API will be available at `http://localhost:5000/api/v1`.*

### 3. Launch Frontend Client

```bash
cd client
npm install
npm run dev
```

*The web application will open at `http://localhost:5173` with Vite reverse proxying `/api` to `:5000`.*

---

## 🧪 Automated Test Verification

Run all test suites:

```bash
node server/test-auth-rbac.js
node server/test-course-curriculum.js
node server/test-commerce-learning.js
node server/test-admin-instructor.js
```
*(All 26 automated unit & integration test suites passed with 0 errors).*

## 📸 Project Screenshots

### Home Page
![LearnX Home Page](screenshots/homepage.png)

### Signup Page
![Signup Page](screenshots/signup.png)

### Course Catalog
![Course Catalog](screenshots/course-catalog.png)

### Instructor Dashboard
![Instructor Dashboard](screenshots/instructor-dashboard.png)
