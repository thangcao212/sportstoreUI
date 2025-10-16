import api from "./axiosConfig";

const brandService = {
  // ✅ Tạo thương hiệu mới
  createBrand: async (brand) => {
    const res = await api.post("/api/brands", brand);
    return res.data;
  },

  // ✅ Cập nhật thương hiệu
  updateBrand: async (id, brand) => {
    const res = await api.put(`/api/brands/${id}`, brand);
    return res.data;
  },

  // ✅ Xóa thương hiệu
  deleteBrand: async (id) => {
    const res = await api.delete(`/api/brands/${id}`);
    return res.data;
  },

  // ✅ Lấy danh sách thương hiệu (có phân trang)
  getAllBrands: async (page = 0, size = 100) => {
    const res = await api.get(`/api/brands?page=${page}&size=${size}`);
    return res.data;
  },

   getAllBrandsNoPaging: async () => {
    const res = await api.get("/api/brands/all");
    return res.data;
  },

  // ✅ Lấy thương hiệu theo ID
  getBrandById: async (id) => {
    const res = await api.get(`/api/brands/${id}`);
    return res.data;
  },
};

export default brandService;
