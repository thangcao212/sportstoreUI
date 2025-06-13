// src/api/authService.js
import api from './axiosConfig';

const authService = {
  /**
   * Gửi yêu cầu đăng nhập đến API backend.
   * @param {object} credentials - Đối tượng chứa email và password.
   * @param {string} credentials.email - Email người dùng.
   * @param {string} credentials.password - Mật khẩu người dùng.
   * @returns {Promise<object>} - Promise trả về AuthResponse { jwt, role } nếu thành công.
   * Promise bị reject với Error nếu có lỗi.
   */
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

  /**
   * Gửi yêu cầu đăng ký người dùng mới đến API backend.
   * @param {object} registrationData - Đối tượng chứa thông tin đăng ký (dựa theo RegisterRequest backend).
   * @returns {Promise<object>} - Promise trả về AuthResponse { jwt, role } nếu thành công.
   * Promise bị reject với Error nếu có lỗi.
   */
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
   
 
};

export default authService; // Export service