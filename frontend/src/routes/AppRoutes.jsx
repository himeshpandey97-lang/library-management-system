import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import DashboardLayout from '../layouts/DashboardLayout';

// Public pages
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ForgotPassword from '../pages/ForgotPassword';

// Student pages
import StudentDashboard from '../pages/StudentDashboard';
import BrowseBooks from '../pages/BrowseBooks';
import BookDetails from '../pages/BookDetails';
import BorrowedBooks from '../pages/BorrowedBooks';
import BorrowHistory from '../pages/BorrowHistory';
import StudentNotifications from '../pages/StudentNotifications';
import StudentProfile from '../pages/StudentProfile';
import PaymentGatewaySite from '../pages/PaymentGatewaySite';

// Admin pages
import AdminDashboard from '../pages/AdminDashboard';
import ManageBooks from '../pages/ManageBooks';
import ManageUsers from '../pages/ManageUsers';
import ManageBorrowRequests from '../pages/ManageBorrowRequests';
import AdminReports from '../pages/AdminReports';

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Standalone Protected Payment Gateway */}
      <Route
        path="/payment-gateway-site"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <PaymentGatewaySite />
          </ProtectedRoute>
        }
      />

      {/* Student Portal Routes */}
      <Route
        path="/student"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/student/dashboard" replace />} />
        <Route path="dashboard" element={<StudentDashboard />} />
        <Route path="browse" element={<BrowseBooks />} />
        <Route path="books/:id" element={<BookDetails />} />
        <Route path="borrowed" element={<BorrowedBooks />} />
        <Route path="history" element={<BorrowHistory />} />
        <Route path="notifications" element={<StudentNotifications />} />
        <Route path="profile" element={<StudentProfile />} />
      </Route>

      {/* Admin Portal Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin', 'librarian']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="books" element={<ManageBooks />} />
        <Route path="users" element={<ManageUsers />} />
        <Route path="borrow-requests" element={<ManageBorrowRequests />} />
        <Route path="reports" element={<AdminReports />} />
      </Route>

      {/* Catch-all Redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;
