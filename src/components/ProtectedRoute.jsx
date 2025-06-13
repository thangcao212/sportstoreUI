// src/components/ProtectedRoute.jsx
// Component để bảo vệ các route, chỉ cho phép người dùng đã đăng nhập truy cập.
// Có thể tùy chọn yêu cầu các role cụ thể.
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; // Hook để lấy trạng thái AuthContext

/**
 * Component bảo vệ route.
 * Nếu chưa đăng nhập, chuyển hướng về trang login.
 * Nếu có yêu cầu role và user không có role phù hợp, chuyển hướng về trang unauthorized.
 * Nếu đủ điều kiện, render route con thông qua <Outlet />.
 * @param {string[]} [allowedRoles] - Mảng các role được phép truy cập route này.
 */
const ProtectedRoute = ({ allowedRoles }) => {
  // Lấy trạng thái đăng nhập và thông tin người dùng từ AuthContext
  const { isAuthenticated, user } = useAuth();

  // 1. Kiểm tra trạng thái đăng nhập
  if (!isAuthenticated) {
    // Nếu chưa đăng nhập, chuyển hướng đến trang /login
    // 'replace' props thay thế entry hiện tại trong lịch sử trình duyệt
    return <Navigate to="/login" replace />;
  }

  // 2. Kiểm tra quyền (role) nếu allowedRoles được cung cấp
  if (allowedRoles && allowedRoles.length > 0) {
    // Lấy role của người dùng hiện tại từ object user trong Context
    const userRole = user?.role; // Giả định object user có trường 'role' (chuỗi hoặc enum value)

    // Kiểm tra xem user có role nào trong danh sách allowedRoles không
    const isAllowed = userRole && allowedRoles.includes(userRole);

    if (!isAllowed) {
      // Nếu user không có role phù hợp, chuyển hướng đến trang /unauthorized
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // 3. Nếu đã đăng nhập và có quyền (hoặc không yêu cầu quyền), cho phép truy cập route con
  // <Outlet /> render component tương ứng với route con được lồng bên trong ProtectedRoute
  return <Outlet />;
};

export default ProtectedRoute;
