import api from "./axiosConfig";

const couponService = {
  createCoupon: async (coupon) => {
    const res = await api.post("/api/coupons", coupon);
    return res.data;
  },

  updateCoupon: async (id, coupon) => {
    const res = await api.put(`/api/coupons/${id}`, coupon);
    return res.data;
  },

  deleteCoupon: async (id) => {
    const res = await api.delete(`/api/coupons/${id}`);
    return res.data;
  },

  getAllCoupons: async (page = 0, size = 10) => {
    const res = await api.get(`/api/coupons?page=${page}&size=${size}`);
    return res.data;
  },

  getCouponById: async (id) => {
    const res = await api.get(`/api/coupons/${id}`);
    return res.data;
  },

  getValidCoupons: async (minOrderValue = null) => {
    const res = await api.get(
      `/api/coupons/valid${minOrderValue ? `?minOrderValue=${minOrderValue}` : ""}`
    );
    return res.data;
  },

  getCouponByCode: async (code) => {
    try {
      const res = await api.get(`/api/coupons/code/${code}`);
      return res.data;
    } catch (error) {
      console.log(`Không thể lấy coupon ${code}:`, error.message);
      return null;
    }
  },

  // SỬA LẠI PHƯƠNG THỨC applyCoupon - THÊM cartItems
  applyCoupon: async (data) => {
    console.log("📦 [couponService.applyCoupon] Gửi request với data:", data);
    
    // Chuẩn bị cartItems từ data.cartItems hoặc tạo empty array
    const cartItems = data.cartItems || [];
    
    // Chuẩn hóa data để đảm bảo đúng format backend mong đợi
    const requestData = {
      code: String(data.code || ''),
      orderTotal: Number(data.orderTotal || data.totalAmount || 0),
      cartItems: cartItems // THÊM CART ITEMS
    };
    
    console.log("📤 [couponService.applyCoupon] Payload sẽ gửi:", requestData);
    
    try {
      const res = await api.post("/api/coupons/apply", requestData);
      console.log("✅ [couponService.applyCoupon] Kết quả từ server:", res.data);
      return res.data;
    } catch (error) {
      console.error("❌ [couponService.applyCoupon] Lỗi từ server:", {
        message: error.message,
        status: error.response?.status,
        data: error.response?.data
      });
      throw error;
    }
  }
};

export default couponService;