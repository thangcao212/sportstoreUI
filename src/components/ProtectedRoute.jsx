// src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom'; // Thêm useLocation
import { useAuth } from '../contexts/AuthContext'; // Import từ Context (không duplicate)

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, user, isAuthLoading, setIntendedPath } = useAuth(); // Thêm setIntendedPath
  const location = useLocation(); // Lấy pathname hiện tại (e.g., /admin)

  // Nếu đang load auth state, chờ (tránh flash redirect)
  if (isAuthLoading) {
    console.log('ProtectedRoute: Loading auth state...'); // Debug
    return <div>Loading...</div>; // Hoặc spinner của bạn
  }

  // 1. Kiểm tra trạng thái đăng nhập
  if (!isAuthenticated) {
    // Set intendedPath = đường dẫn hiện tại trước khi redirect
    console.log('ProtectedRoute: Not authenticated, setting intendedPath:', location.pathname, 'and redirect to /login');
    setIntendedPath(location.pathname); // Lưu vào state + localStorage (AuthContext sẽ handle)
    return <Navigate to="/login" replace state={{ from: location }} />; // Optional: Pass state nếu cần
  }

  // 2. Kiểm tra quyền (role) nếu allowedRoles được cung cấp
  if (allowedRoles && allowedRoles.length > 0) {
    const userRole = user?.role;
    const isAllowed = userRole && allowedRoles.includes(userRole);
    console.log('ProtectedRoute: User role check', { userRole, allowedRoles, isAllowed, currentPath: location.pathname });

    if (!isAllowed) {
      // Optional: Set intendedPath nếu muốn quay lại sau (nhưng thường không, vì unauthorized)
      // setIntendedPath(location.pathname);
      console.log('ProtectedRoute: Unauthorized, redirect to /unauthorized');
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // 3. OK, render Outlet
  console.log('ProtectedRoute: Access granted to', location.pathname);
  return <Outlet />;
};

export default ProtectedRoute;