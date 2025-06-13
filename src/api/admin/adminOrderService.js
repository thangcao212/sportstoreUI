import api from '../axiosConfig';
import { message } from 'antd';

const adminOrderService = {
  // Lấy danh sách tất cả đơn hàng
  getAllOrders: async (params = { page: 0, size: 20 }) => {
    const res = await api.get('/api/orders/admin/all', { params });
    return res.data; // Trả về PageResponse<OrderResponse>
  },

  // Lấy chi tiết đơn hàng cho admin
  getOrderDetails: async (orderId) => {
    const res = await api.get(`/api/orders/admin/${orderId}`);
    return res.data; // Trả về OrderResponse
  },

  // Cập nhật trạng thái đơn hàng
  updateOrderStatus: async (orderId, status) => {
    const res = await api.put(`/api/orders/admin/${orderId}/status`, { status });
    return res.data; // Trả về OrderResponse
  },

  // Thêm số tracking
  addTrackingNumber: async (orderId, trackingNumber) => {
    const res = await api.put(`/api/orders/admin/${orderId}/tracking`, { trackingNumber });
    return res.data; // Trả về OrderResponse
  },

  // Tìm kiếm đơn hàng
  searchOrders: async (params = {}) => {
    try {
      const res = await api.get('/api/orders/admin/search', { params });
      return res.data;
    } catch (err) {
      console.error('Search Orders Error:', err.message);
      if (err.message.includes("Ward not found")) {
        message.error("Mã xã không hợp lệ. Vui lòng kiểm tra lại.");
      } else if (err.message.includes("District not found")) {
        message.error("Mã huyện không hợp lệ. Vui lòng kiểm tra lại.");
      } else if (err.message.includes("Province not found")) {
        message.error("Mã tỉnh không hợp lệ. Vui lòng kiểm tra lại.");
      } else {
        message.error("Lỗi khi tìm kiếm đơn hàng: " + err.message);
      }
      throw err;
    }
  },
};

export default adminOrderService;