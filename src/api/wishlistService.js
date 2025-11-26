// src/api/wishlistService.js
import api from './axiosConfig';

const wishlistService = {
  /**
   * Lấy wishlist của user hiện tại
   * GET /api/wishlists/current
   */
  getMyWishlist: async () => {
    const res = await api.get('/api/wishlists/current');
    return res.data; // { success: true, message: "...", data: { id, items: [...] } }
  },

  /**
   * Thêm sản phẩm vào wishlist
   * POST /api/wishlists/add
   * Body: { productId: 5 }
   */
  addToWishlist: async (productId) => {
    const res = await api.post('/api/wishlists/add', { productId });
    return res.data;
  },

  /**
   * Xóa sản phẩm khỏi wishlist
   * DELETE /api/wishlists/remove/{productId}
   */
  removeFromWishlist: async (productId) => {
    const res = await api.delete(`/api/wishlists/remove/${productId}`);
    return res.data;
  },
};

export default wishlistService;