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

applyCoupon: async (code, totalAmount) => {
  const res = await api.post("/api/coupons/apply", { code, orderTotal: totalAmount });
  return res.data;
},
};

export default couponService;
