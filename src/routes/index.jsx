// src/routes/AppRoutes.jsx
import React from 'react';
import { Routes, Route } from 'react-router-dom';
import publicRoutes from './publicRoutes';
import customerRoutes from './customerRoutes';
import adminRoutes from './adminRoutes';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminRoute from '../components/AdminRoute';
import CustomerLayout from '../layouts/CustomerLayout';
import AdminLayout from '../layouts/AdminLayout';

const AppRoutes = () => {
  return (
    <Routes>
      {/* --- Public + Customer Layout chung --- */}
      <Route element={<CustomerLayout />}>
        {/* Public routes */}
        {publicRoutes.map((route, index) => (
          <Route key={index} path={route.path} element={route.element} />
        ))}

        {/* Protected (cần đăng nhập) */}
        <Route element={<ProtectedRoute />}>
          {customerRoutes.map((route, index) => (
            <Route key={index} path={route.path} element={route.element} />
          ))}
        </Route>
      </Route>

      {/* --- Admin routes riêng --- */}
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          {adminRoutes.map((route, index) => (
            <Route key={index} path={route.path} element={route.element} />
          ))}
        </Route>
      </Route>
    </Routes>
  );
};

export default AppRoutes;
