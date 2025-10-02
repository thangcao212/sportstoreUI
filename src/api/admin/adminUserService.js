// src/api/adminUserService.js
import api from '../axiosConfig';
import { message } from 'antd';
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

  ///

  

  
  // User mới theo ngày
  getDailyNewUsers: async (month, year) => {
    try {
      return await api.get("/api/user/daily", { params: { month, year } });
    } catch (error) {
      message.error(error.message || "Không thể lấy user mới theo ngày");
      throw error;
    }
  },

  // User mới theo tháng
  getMonthlyNewUsers: async (year) => {
    try {
      return await api.get("/api/user/monthly", { params: { year } });
    } catch (error) {
      message.error(error.message || "Không thể lấy user mới theo tháng");
      throw error;
    }
  },

  // User mới theo năm
  getYearlyNewUsers: async () => {
    try {
      return await api.get("/api/user/yearly");
    } catch (error) {
      message.error(error.message || "Không thể lấy user mới theo năm");
      throw error;
    }
  },

};

export default adminUserService;
