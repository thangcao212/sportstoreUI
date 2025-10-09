// src/contexts/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Thêm để handle redirect trong provider
import { UserRole } from '../enum/UserRole'; // Import Enum UserRole

// Tạo Context
export const AuthContext = createContext(null);

/**
 * Provider cho AuthContext.
 * Quản lý trạng thái isAuthenticated, user info, token, role, intendedPath.
 * Lưu token vào localStorage để duy trì trạng thái sau khi refresh trang.
 */
export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [role, setRole] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  // Thêm state để lưu đường dẫn dự định
  const [intendedPath, setIntendedPath] = useState(null);

  const navigate = useNavigate(); // Thêm để redirect tự động sau load

  // Effect để tải trạng thái từ localStorage khi ứng dụng khởi động
  useEffect(() => {
    console.log("AuthContext useEffect: Attempting to load auth state from localStorage...");
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');
    const storedRole = localStorage.getItem('authRole');
    // Tải intendedPath từ localStorage nếu có
    const storedIntendedPath = localStorage.getItem('intendedPath');

    if (storedToken && storedUser && storedRole) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
        setRole(storedRole);
        setIsAuthenticated(true);
        if (storedIntendedPath) {
          setIntendedPath(storedIntendedPath);
          // Tùy chọn: Redirect ngay nếu có intendedPath (nhưng chỉ nếu không phải protected route đang load)
          // navigate(storedIntendedPath, { replace: true });
          localStorage.removeItem('intendedPath'); // Xóa ngay để tránh loop
        }
        console.log("AuthContext useEffect: Successfully loaded auth state from localStorage.");
      } catch (e) {
        console.error("AuthContext useEffect: Failed to parse user from localStorage", e);
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUser');
        localStorage.removeItem('authRole');
        localStorage.removeItem('intendedPath');
        setToken(null);
        setUser(null);
        setRole(null);
        setIntendedPath(null);
        setIsAuthenticated(false);
      }
    } else {
      console.log("AuthContext useEffect: No auth state found in localStorage.");
    }
    setIsAuthLoading(false);
    console.log("AuthContext useEffect: Set isAuthLoading to false.");
  }, [navigate]); // Thêm navigate dependency nếu dùng

  // Hàm đăng nhập - cải thiện clear intendedPath và log
  const login = (newToken, userData, userRole, navigate) => {
    console.log("AuthContext: login called with role:", userRole);
    setToken(newToken);
    setUser(userData);
    setRole(userRole);
    setIsAuthenticated(true);

    // Lưu vào localStorage
    localStorage.setItem('authToken', newToken);
    localStorage.setItem('authUser', JSON.stringify(userData));
    localStorage.setItem('authRole', userRole);

    console.log("AuthContext: User logged in. State and localStorage updated.");

    // Chuyển hướng về intendedPath (nếu có) hoặc trang mặc định
    if (intendedPath) {
      console.log("AuthContext: Redirecting to intendedPath:", intendedPath);
      localStorage.removeItem('intendedPath'); // Xóa sau khi sử dụng
      setIntendedPath(null); // Clear state
      navigate(intendedPath, { replace: true }); // replace để tránh back history
    } else {
      console.log("AuthContext: No intendedPath, redirecting to home '/'");
      navigate('/', { replace: true });
    }
  };

  // Hàm đăng xuất
  const logout = () => {
    console.log("AuthContext: logout called.");
    setToken(null);
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
    setIntendedPath(null);

    // Xóa khỏi localStorage
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    localStorage.removeItem('authRole');
    localStorage.removeItem('intendedPath');

    console.log("AuthContext: User logged out. State and localStorage cleared.");
  };

  // Giá trị của Context
  const contextValue = {
    isAuthenticated,
    user,
    token,
    role,
    isAuthLoading,
    intendedPath,
    setIntendedPath, // Thêm hàm để set intendedPath
    login,
    logout,
    isAdmin: role === UserRole.ADMIN,
    isCustomer: role === UserRole.CUSTOMER,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom Hook để sử dụng AuthContext
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};