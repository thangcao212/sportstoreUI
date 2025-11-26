import api from './axiosConfig';

const categoryService = {
  createCategory: async (formData) => {
    const res = await api.post('/api/categories', formData);
    return res.data;
  },

  createCategoryHierarchy: async (categoryNames) => {
    const res = await api.post('/api/categories/hierarchy', { categoryNames });
    return res.data;
  },

  updateCategory: async (id, formData) => {
    const res = await api.put(`/api/categories/${id}`, formData);
    return res.data;
  },

  deleteCategory: async (id) => {
    const res = await api.delete(`/api/categories/${id}`);
    return res.message; // hoặc return res nếu bạn muốn lấy message/status
  },

  getCategoryById: async (id) => {
    const res = await api.get(`/api/categories/${id}`);
    return res.data;
  },

  getAllCategories: async () => {
    const res = await api.get('/api/categories');
    return res.data;
  },

  getRootCategories: async () => {
    const res = await api.get('/api/categories/roots');
    return res.data;
  },

  getChildCategories: async (parentId) => {
    const res = await api.get(`/api/categories/${parentId}/children`);
    return res.data;
  },

  getCategoriesPage: async (params = { page: 0, size: 10 }) => {
    const res = await api.get('/api/categories/page', { params });
    // ⚠️ res.data là object chứa: data (array), totalElements, currentPage...
    return res.data;
  }
};

export default categoryService;