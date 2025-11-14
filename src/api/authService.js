// src/api/authService.js
import api from './axiosConfig';

const authService = {
 
  login: async (credentials) => {
    try {
      // Gọi API POST /api/auth/login
      const response = await api.post('/api/auth/login', credentials);

      // response.data sẽ là ApiResponse từ backend
      // response.data.data sẽ là AuthResponse { jwt, role }
      return response.data; // Trả về toàn bộ ApiResponse hoặc response.data.data (AuthResponse) tùy cách bạn muốn xử lý ở component
    } catch (error) {
      // Error đã được xử lý và re-throw trong axiosConfig.js, chỉ cần throw lại
      throw error;
    }
  },

  
  register: async (registrationData) => {
    try {
      // Gọi API POST /api/auth/register
      const response = await api.post('/api/auth/register', registrationData);

      // response.data sẽ là ApiResponse từ backend
      // response.data.data sẽ là AuthResponse { jwt, role }
      return response; // Trả về toàn bộ ApiResponse hoặc response.data.data (AuthResponse)
    } catch (error) {
       // Error đã được xử lý và re-throw trong axiosConfig.js, chỉ cần throw lại
      throw error;
    }
  },

  // Bạn có thể thêm các hàm khác liên quan đến auth tại đây (ví dụ: logout, refresh token...)
   // 👇 Thêm forgot password (bước 1)
  forgotPassword: async (email) => {
    const response = await api.post('/api/auth/forgot-password', { email });
    return response;
  },

  // 👇 Thêm verify OTP + reset (bước 2)
  verifyOtpAndReset: async (payload) => {
    const response = await api.post('/api/auth/verify-otp-reset', payload);
    return response;
  },
 
};

export default authService; // Export service