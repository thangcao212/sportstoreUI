// Updated reviewService.js
import api from "./axiosConfig";

const reviewService = {
  // User endpoints
  createReview: async (reviewData, images = []) => {
    const formData = new FormData();
    formData.append("review", JSON.stringify(reviewData));
    images.forEach((image) => {
      if (image) formData.append("images", image);
    });
    const res = await api.post("/api/reviews", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  updateReview: async (id, reviewData, images = []) => {
    const formData = new FormData();
    formData.append("review", JSON.stringify(reviewData));
    images.forEach((image) => {
      if (image) formData.append("images", image);
    });
    const res = await api.put(`/api/reviews/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },

  deleteReview: async (id) => {
    const res = await api.delete(`/api/reviews/${id}`);
    return res.data;
  },

  getReviewsByProduct: async (productId, page = 0, size = 10) => {
    const res = await api.get(`/api/reviews/product/${productId}?page=${page}&size=${size}`);
    return res.data;
  },

  getReviewsByCurrentUser: async (page = 0, size = 10) => {
    const res = await api.get(`/api/reviews/user?page=${page}&size=${size}`);
    return res.data;
  },

  getReviewById: async (id) => {
    const res = await api.get(`/api/reviews/${id}`);
    return res.data;
  },

  // Admin endpoints
  getAllReviews: async (page = 0, size = 10, filters = {}) => {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });

    // FIXED: Only append filters if they are defined and not empty
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params.append(key, value.toString());
      }
    });

    const res = await api.get(`/api/reviews?${params.toString()}`);
    return res.data;
  },

  updateReviewStatus: async (id, status) => {
    const res = await api.put(`/api/reviews/${id}/status`, { status });
    return res.data;
  },

  replyToReview: async (id, reply) => {
    const res = await api.post(`/api/reviews/${id}/reply`, { reply });
    return res.data;
  },

  softDeleteReview: async (id) => {
    const res = await api.delete(`/api/reviews/${id}/soft`);
    return res.data;
  },

  getDetailedReview: async (id) => {
    const res = await api.get(`/api/reviews/${id}/detail`);
    return res.data;
  },

  getReviewStats: async () => {
    const res = await api.get("/api/reviews/stats");
    return res.data;
  },
};

export default reviewService;