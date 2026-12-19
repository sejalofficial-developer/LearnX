import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import MainLayout from '../layouts/MainLayout.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';

// Public Pages
import Home from '../pages/public/Home.jsx';
import CourseCatalog from '../pages/public/CourseCatalog.jsx';
import CourseDetail from '../pages/public/CourseDetail.jsx';
import Login from '../pages/public/Login.jsx';
import Signup from '../pages/public/Signup.jsx';

// Student Pages
import MyCourses from '../pages/student/MyCourses.jsx';
import OrderReceipts from '../pages/student/OrderReceipts.jsx';
import PlayerView from '../pages/student/PlayerView.jsx';

// Instructor Pages
import InstructorDashboard from '../pages/instructor/InstructorDashboard.jsx';
import CourseBuilder from '../pages/instructor/CourseBuilder.jsx';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard.jsx';
import UserManagement from '../pages/admin/UserManagement.jsx';

// Common Pages
import ProfileSettings from '../pages/common/ProfileSettings.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages with MainLayout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/courses" element={<CourseCatalog />} />
        <Route path="/courses/:slug" element={<CourseDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      {/* Student Learning Player (Full Screen) */}
      <Route element={<ProtectedRoute allowedRoles={['student', 'instructor', 'admin']} />}>
        <Route path="/student/courses/:courseId/learn" element={<PlayerView />} />
      </Route>

      {/* Authenticated Dashboard Workspaces with DashboardLayout */}
      <Route element={<ProtectedRoute allowedRoles={['student', 'instructor', 'admin']} />}>
        <Route element={<DashboardLayout />}>
          {/* Profile Route for all roles */}
          <Route path="/profile" element={<ProfileSettings />} />

          {/* Student Sub-routes */}
          <Route path="/student/my-courses" element={<MyCourses />} />
          <Route path="/student/orders" element={<OrderReceipts />} />

          {/* Instructor Sub-routes */}
          <Route element={<ProtectedRoute allowedRoles={['instructor', 'admin']} />}>
            <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
            <Route path="/instructor/courses" element={<InstructorDashboard />} />
            <Route path="/instructor/courses/new" element={<CourseBuilder />} />
            <Route path="/instructor/courses/:id/edit" element={<CourseBuilder />} />
            <Route path="/instructor/analytics" element={<InstructorDashboard />} />
          </Route>

          {/* Admin Sub-routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/courses" element={<CourseCatalog />} />
          </Route>
        </Route>
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
