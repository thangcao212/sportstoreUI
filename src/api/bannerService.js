// src/api/bannerService.js
import api from './axiosConfig';

const bannerService = {
  /** [POST] /api/banners - Tạo banner mới (dạng multipart/form-data) */
  createBanner: async (formData) => {
    const res = await api.post('/api/banners', formData);
    return res.data;
  },

  /** [PUT] /api/banners/{id} - Cập nhật banner */
  updateBanner: async (id, formData) => {
    const res = await api.put(`/api/banners/${id}`, formData);
    return res.data;
  },

  /** [DELETE] /api/banners/{id} - Xóa banner */
  deleteBanner: async (id) => {
    const res = await api.delete(`/api/banners/${id}`);
    return res.data;
  },

  /** [GET] /api/banners/{id} - Lấy chi tiết banner */
  getBannerById: async (id) => {
    const res = await api.get(`/api/banners/${id}`);
    return res.data;
  },

  /** [GET] /api/banners - Lấy tất cả banner (phân trang) */
  getAllBanners: async (params = { page: 0, size: 10, sortBy: 'displayOrder,asc' }) => {
    const res = await api.get('/api/banners', { params });
    return res.data;
  },

  /** [GET] /api/banners/active - Lấy banner active (phân trang) */
  getActiveBanners: async (params = { page: 0, size: 10, sortBy: 'displayOrder,asc' }) => {
    const res = await api.get('/api/banners/active', { params });
    return res.data;
  },
};

export default bannerService;