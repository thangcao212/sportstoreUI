// src/hooks/useAuth.js
// Custom hook để sử dụng AuthContext một cách thuận tiện.
// File này chỉ đơn giản export useAuth từ AuthContext.jsx.
// Việc tách ra giúp cấu trúc rõ ràng hơn.

import { useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext'; // Import Context đã tạo

/**
 * Custom hook để truy cập AuthContext.
 * Giúp các component dễ dàng lấy trạng thái đăng nhập, thông tin user, token.
 * @returns {object} - Object chứa isAuthenticated, user, token, role, login, logout, ...
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  // Kiểm tra xem hook có được sử dụng bên trong AuthProvider không
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
export default useAuth;

// Export AuthContext nếu cần (thường không cần thiết khi có hook)
// export { AuthContext };

// Chỉ export hook là đủ cho hầu hết trường hợp
// export default useAuth; // Có thể export default nếu muốn
