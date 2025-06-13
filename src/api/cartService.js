// src/api/cartService.js
import api from './axiosConfig';

const cartService = {
  // Lấy giỏ hàng hiện tại của người dùng
  getCart: async () => {
    return api.get('/api/cart');
  },

  // Thêm sản phẩm vào giỏ hàng
  addToCart: async (productId, quantity,size) => {
    return api.post('/api/cart/items', {
      productId,
      quantity,
      size
    });
  },

  // Cập nhật số lượng sản phẩm trong giỏ hàng
  updateQuantity: async (cartItemId, quantity) => {
    return api.put(`/api/cart/items/${cartItemId}`, {
      quantity,
    });
  },

  // Xoá một sản phẩm khỏi giỏ hàng (bằng productId)
  removeItem: async (productId) => {
    return api.delete(`/api/cart/items/product/${productId}`);
  },

  // Xoá toàn bộ giỏ hàng
  clearCart: async () => {
    return api.delete('/api/cart');
  },
};

export default cartService;
