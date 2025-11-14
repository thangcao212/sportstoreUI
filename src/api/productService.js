// src/api/productService.js
import api from './axiosConfig';

const productService = {
  /** [POST] /api/products - Tạo sản phẩm mới (dạng multipart/form-data) */
  createProduct: async (formData) => {
    const res = await api.post('/api/products', formData);
    // Removed: headers: { 'Content-Type': 'multipart/form-data' }
    return res.data;
  },

  /** [PUT] /api/products/{id} - Cập nhật sản phẩm */
  updateProduct: async (id, formData) => {
    const res = await api.put(`/api/products/${id}`, formData);
    // Removed: headers: { 'Content-Type': 'multipart/form-data' }
    return res.data;
  },

  getTopSellingProducts: async (limit = 8, pastMonth = true) => {
  try {
    const res = await api.get('/api/products/top-selling', { 
      params: { limit, pastMonth } 
    });
    return res.data; // Trả List<ProductResponse>
  } catch (err) {
    console.error('Lỗi fetch top-selling:', err);
    throw new Error(err.response?.data?.message || 'Không tải được sản phẩm bán chạy');
  }
},

  /** [DELETE] /api/products/{id} - Xóa sản phẩm */
  deleteProduct: async (id) => {
    const res = await api.delete(`/api/products/${id}`);
    return res.data;
  },

  /** [GET] /api/products/{id} - Lấy chi tiết sản phẩm */
  getProductById: async (id) => {
    const res = await api.get(`/api/products/${id}`);
    return res.data;
  },

  /** [GET] /api/products - Lấy tất cả sản phẩm */
  getAllProducts: async () => {
    const res = await api.get('/api/products');
    return res.data;
  },

  /** [GET] /api/products/page - Phân trang sản phẩm */
  getProductsPage: async (params = { page: 0, size: 10, sort: 'id', direction: 'ASC' }) => {
    const res = await api.get('/api/products/page', { params });
    return res.data;
  },

  /** [GET] /api/products/search?name=abc - Tìm kiếm sản phẩm theo tên */
  searchProductsByName: async (name) => {
    const res = await api.get(`/api/products/search`, { params: { name } });
    return res.data;
  },

  /** [GET] /api/products/category/{id} - Lấy sản phẩm theo danh mục */
  getProductsByCategory: async (categoryId) => {
    const res = await api.get(`/api/products/category/${categoryId}`);
    return res.data;
  },

  searchProducts: async (params) => {
    const res = await api.get('/api/products/search', { params });
    return res;
  },

  /** [POST] /api/products/import - Import sản phẩm từ Excel (dạng multipart/form-data) */
  importProductsFromExcel: async (excelFile) => {
    const formData = new FormData();
    formData.append('file', excelFile);
    const res = await api.post('/api/products/import', formData);
    // Removed: headers: { 'Content-Type': 'multipart/form-data' }
    return res.data;
  },
};

export default productService;