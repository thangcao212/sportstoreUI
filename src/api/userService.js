// src/api/userService.js (Updated - Added chat APIs)
import api from './axiosConfig';
import { message } from 'antd';

const userService = {
  /**
   * Lấy thông tin profile user (GET /api/user/profile)
   * @returns {Promise<object>} Profile data { username, email, phone, birthday, avatar, addresses }
   */
  getProfile: async () => {
    try {
      const res = await api.get('/api/user/profile');
      return res; // Đã unwrap trong axiosConfig → res là data trực tiếp
    } catch (error) {
      message.error(error.message || 'Lỗi tải profile');
      throw error;
    }
  },

  /**
   * Cập nhật profile (PUT /api/user/profile)
   * @param {object} data - { username, phone, birthday (YYYY-MM-DD) }
   * @returns {Promise<object>} Updated profile
   */
  updateProfile: async (data) => {
    try {
      const res = await api.put('/api/user/profile', data);
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi cập nhật profile');
      throw error;
    }
  },

  /**
   * Upload avatar (POST /api/user/upload-avatar)
   * @param {FormData} formData - FormData containing 'avatar' file (matches product pattern)
   * @returns {Promise<string>} Avatar URL
   */
  uploadAvatar: async (formData) => {
    try {
      // 👈 Fixed: Send FormData directly, no manual Content-Type (axios auto-sets with boundary)
      const res = await api.post('/api/user/upload-avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' } // Optional: Explicit nếu cần
      });
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi upload avatar');
      throw error;
    }
  },

  /**
   * Đổi mật khẩu (PUT /api/user/change-password)
   * @param {object} data - { oldPassword, newPassword }
   * @returns {Promise<object>} Success message
   */
  changePassword: async (data) => {
    try {
      const res = await api.put('/api/user/change-password', data);
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi đổi mật khẩu');
      throw error;
    }
  },

  /**
   * Quên mật khẩu (POST /api/user/forgot-password)
   * @param {object} data - { email }
   * @returns {Promise<object>} Success message
   */
//   forgotPassword: async (data) => {
//     try {
//       const res = await api.post('/api/user/forgot-password', data);
//       return res;
//     } catch (error) {
//       message.error(error.message || 'Lỗi gửi email reset');
//       throw error;
//     }
//   },

  /**
   * Đăng xuất tất cả thiết bị (POST /api/user/logout-all)
   * @returns {Promise<object>} Success message
   */
  logoutAll: async () => {
    try {
      const res = await api.post('/api/user/logout-all');
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi đăng xuất');
      throw error;
    }
  },

  /**
   * Lấy danh sách địa chỉ (GET /api/user/addresses)
   * @returns {Promise<array>} List addresses
   */
  getAddresses: async () => {
    try {
      const res = await api.get('/api/user/addresses');
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi tải địa chỉ');
      throw error;
    }
  },

  /**
   * Thêm địa chỉ mới (POST /api/user/addresses)
   * @param {object} data - { street, provinceCode, districtCode, wardCode, label, isDefault }
   * @returns {Promise<object>} New address
   */
  addAddress: async (data) => {
    try {
      const res = await api.post('/api/user/addresses', data);
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi thêm địa chỉ');
      throw error;
    }
  },

  /**
   * Cập nhật địa chỉ (PUT /api/user/addresses/{id})
   * @param {number} id - Address ID
   * @param {object} data - { street, provinceCode, districtCode, wardCode, label, isDefault }
   * @returns {Promise<object>} Updated address
   */
  updateAddress: async (id, data) => {
    try {
      const res = await api.put(`/api/user/addresses/${id}`, data);
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi cập nhật địa chỉ');
      throw error;
    }
  },

  /**
   * Xóa địa chỉ (DELETE /api/user/addresses/{id})
   * @param {number} id - Address ID
   * @returns {Promise<object>} Success message
   */
  deleteAddress: async (id) => {
    try {
      const res = await api.delete(`/api/user/addresses/${id}`);
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi xóa địa chỉ');
      throw error;
    }
  },

  // 👈 THÊM: Chat APIs (REST endpoints dưới /api/user)

  /**
   * Tạo hoặc lấy conversation chat với admin (POST /api/user/conversations)
   * @returns {Promise<object>} Conversation object { id, user, createdAt, messages }
   */
  createConversation: async () => {
    try {
      const res = await api.post('/api/user/conversations');
      message.success('Khởi tạo chat thành công'); // Optional: Notify user
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi khởi tạo chat');
      throw error;
    }
  },

  /**
   * Lấy lịch sử tin nhắn của conversation (GET /api/user/conversations/{id}/messages)
   * @param {number} conversationId - ID của conversation
   * @param {number} [page=0] - Trang hiện tại (mặc định 0)
   * @param {number} [size=50] - Số lượng tin nhắn mỗi trang (mặc định 50)
   * @returns {Promise<array>} List messages { id, content, sender, sentAt, isRead }
   */
  getMessages: async (conversationId, page = 0, size = 50) => {
    try {
      const res = await api.get(`/api/user/conversations/${conversationId}/messages?page=${page}&size=${size}`);
      return res;
    } catch (error) {
      message.error(error.message || 'Lỗi tải tin nhắn');
      throw error;
    }
  },
};

export default userService;