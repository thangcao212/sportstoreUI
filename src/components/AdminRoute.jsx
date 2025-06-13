// src/components/AdminRoute.jsx
// Component bảo vệ route chỉ cho phép người dùng có quyền Admin truy cập.
// Đây là một trường hợp cụ thể của ProtectedRoute.
import React from 'react';
import ProtectedRoute from './ProtectedRoute';
// Import Enum UserRole nếu bạn sử dụng nó để định nghĩa các role
import { UserRole } from '../enum/UserRole'; // Đảm bảo đường dẫn và tên Enum đúng

/**
 * Component bảo vệ route chỉ cho phép Admin truy cập.
 * Sử dụng ProtectedRoute và chỉ định allowedRoles là [UserRole.ADMIN].
 */
const AdminRoute = () => {
  // Truyền mảng chỉ chứa role ADMIN vào allowedRoles của ProtectedRoute
  return <ProtectedRoute allowedRoles={[UserRole.ADMIN]} />;
};

export default AdminRoute;
