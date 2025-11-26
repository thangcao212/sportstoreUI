import api from './axiosConfig';

const orderService = {
  // Tạo đơn hàng từ giỏ hàng
  createOrderFromCart: async (data) => {
    const res = await api.post('/api/orders', data);
    return res.data; // Trả về OrderResponse
  },

  // Lấy lịch sử đơn hàng của người dùng
  getUserOrderHistory: async (params = { page: 0, size: 10 }) => {
    const res = await api.get('/api/orders/my-history', { params });
    return res.data; // Trả về PageResponse<OrderResponse>
  },

  // Lấy chi tiết đơn hàng
  getOrderDetails: async (orderId) => {
    const res = await api.get(`/api/orders/${orderId}`);
    return res.data; // Trả về OrderResponse
  },

  // Hủy đơn hàng
  cancelOrder: async (orderId) => {
    const res = await api.put(`/api/orders/${orderId}/cancel`);
    return res.data; // Trả về OrderResponse
  },

  getCheckoutDetails: async (orderId) => {
    const res = await api.get(`/api/orders/${orderId}/checkout`);
    return res.data; // Trả về ApiResponse<Map<String, Object>>
  },

  checkPaymentStatus: async (orderId) => {
    const res = await api.post(`/api/orders/${orderId}/check-payment-status`);
    return res.data; // Trả về ApiResponse<Map<String, String>>
  },

  getBestSellers: async (limit = 12) => {
    const res = await api.get('/api/orders/best-sellers', {
      params: { limit },
    });
    return res.data; // Trả về ApiResponse<List<ProductCardDto>>
  },

};

export default orderService;