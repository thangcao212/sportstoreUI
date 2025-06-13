// src/api/adminUserService.js
import api from '../axiosConfig';

const adminUserService = {
 
  getUsers: async (page = 0, size = 10) => {
    try {
      const res = await api.get(`/api/user/users?page=${page}&size=${size}`);
      return res; // ✅ ĐÃ unwrap trong axiosConfig → không cần res.data
    } catch (error) {
      throw error;
    }
  },

  /**
   * Xoá người dùng theo ID
   * @param {number} id
   */
  deleteUser: async (id) => {
    try {
      const res = await api.delete(`/api/user/${id}`);
      return res; // ✅ Không cần res.data
    } catch (error) {
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const res = await api.get(`/api/user/me`);
      return res; // ✅ ĐÃ unwrap trong axiosConfig → không cần res.data
    } catch (error) {
      throw error;
    }
  },

};

export default adminUserService;
