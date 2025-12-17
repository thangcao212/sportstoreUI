import api from '../axiosConfig';
import { message } from 'antd';

const adminOrderService = {
  // Lấy danh sách tất cả đơn hàng (ADMIN)
  getAllOrders: async (params = { page: 0, size: 20 }) => {
    try {
      const res = await api.get('/api/orders/admin/all', { params });
      return res.data; // Trả về ApiResponse<PageResponse<OrderResponse>>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể lấy danh sách đơn hàng');
      throw err;
    }
  },

  // Lấy chi tiết đơn hàng cho admin
  getOrderDetails: async (orderId) => {
    try {
      const res = await api.get(`/api/orders/admin/${orderId}`);
      return res.data; // Trả về ApiResponse<OrderResponse>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể lấy chi tiết đơn hàng');
      throw err;
    }
  },

  // Cập nhật trạng thái đơn hàng
  updateOrderStatus: async (orderId, status) => {
    try {
      const res = await api.put(`/api/orders/admin/${orderId}/status`, { status });
      return res.data; // Trả về ApiResponse<OrderResponse>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể cập nhật trạng thái đơn hàng');
      throw err;
    }
  },

 

  // Tìm kiếm đơn hàng
  searchOrders: async (searchRequest = {}, page = 0, size = 20) => {
    try {
      const res = await api.post(`/api/orders/search?page=${page}&size=${size}`, searchRequest);
      return res.data; // Trả về ApiResponse<PageResponse<OrderResponse>>
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Lỗi khi tìm kiếm đơn hàng';
      if (errorMessage.includes('Province not found')) {
        message.error('Mã tỉnh không hợp lệ. Vui lòng kiểm tra lại.');
      } else if (errorMessage.includes('District not found')) {
        message.error('Mã huyện không hợp lệ. Vui lòng kiểm tra lại.');
      } else if (errorMessage.includes('Ward not found')) {
        message.error('Mã xã không hợp lệ. Vui lòng kiểm tra lại.');
      } else {
        message.error(errorMessage);
      }
      throw err;
    }
  },

 

  

  // ================== DASHBOARD ==================

  // Lấy thống kê theo ngày trong tháng
  getDailyTransactions: async (month, year) => {
    try {
      const res = await api.get(`/api/orders/daily-transactions`, {
        params: { month, year },
      });
      return res.data; // Map<day, count>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể lấy thống kê theo ngày');
      throw err;
    }
  },

  // 👈 NEW: Lấy thống kê lợi nhuận theo ngày
  getDailyProfit: async (month, year) => {
    try {
      const res = await api.get(`/api/orders/daily-profit`, {
        params: { month, year },
      });
      return res.data; // Map<day, profit>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể lấy thống kê lợi nhuận theo ngày');
      throw err;
    }
  },

  // Lấy thống kê theo tuần hiện tại
  getWeeklyTransactions: async () => {
    try {
      const res = await api.get(`/api/orders/weekly-transactions`);
      return res.data; // Map<dayOfWeek, count>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể lấy thống kê theo tuần');
      throw err;
    }
  },

  // 👈 NEW: Lấy thống kê lợi nhuận theo tuần
  getWeeklyProfit: async () => {
    try {
      const res = await api.get(`/api/orders/weekly-profit`);
      return res.data; // Map<dayOfWeek, profit>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể lấy thống kê lợi nhuận theo tuần');
      throw err;
    }
  },

  // Lấy tổng quan KPI
  getSummary: async () => {
    try {
      const res = await api.get("/api/orders/summary");
      return res.data; 
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể lấy thống kê tổng quan");
      throw err;
    }
  },

  getUniqueUserEmails: async () => {
  try {
    const res = await api.get('/api/orders/unique-emails');
    return res.data; // Trả về list [{value, label}]
  } catch (err) {
    message.error(err.response?.data?.message || 'Không thể lấy danh sách email');
    throw err;
  }
},

  // ================== ORDER STATS ==================

  // Tỷ lệ đơn hàng theo trạng thái
  getOrderStatusRatio: async () => {
    try {
      const res = await api.get("/api/orders/status-ratio");
      return res.data;
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể lấy tỷ lệ trạng thái đơn hàng");
      throw err;
    }
  },

 

  // Doanh thu theo tháng trong năm
  getMonthlyRevenue: async (year) => {
    try {
      const res = await api.get("/api/orders/monthly-revenue", { params: { year } });
      return res.data;
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể lấy doanh thu theo tháng");
      throw err;
    }
  },

  // 👈 NEW: Lợi nhuận theo tháng
  getMonthlyProfit: async (year) => {
    try {
      const res = await api.get("/api/orders/monthly-profit", { params: { year } });
      return res.data; // Map<month, profit>
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể lấy lợi nhuận theo tháng");
      throw err;
    }
  },

  // 👈 NEW: Lợi nhuận theo năm
  getYearlyProfit: async (yearsBack = 5) => {
    try {
      const res = await api.get("/api/orders/yearly-profit", { params: { yearsBack } });
      return res.data; // Map<year, profit>
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể lấy lợi nhuận theo năm");
      throw err;
    }
  },

  // Top sản phẩm bán chạy - hỗ trợ lọc theo năm/tháng
getTopProducts: async (limit = 10, year = null, month = null) => {
  try {
    const params = { limit };
    if (year) params.year = year;
    if (month) params.month = month;

    const res = await api.get("/api/orders/top-products", { params });
    return res.data;
  } catch (err) {
    message.error(err.response?.data?.message || "Không thể lấy top sản phẩm bán chạy");
    throw err;
  }
},

// Top sản phẩm bán kém - hỗ trợ lọc theo năm/tháng
getWorstProducts: async (limit = 10, year = null, month = null) => {
  try {
    const params = { limit };
    if (year) params.year = year;
    if (month) params.month = month;

    const res = await api.get("/api/orders/worst-products", { params });
    return res.data;
  } catch (err) {
    message.error(err.response?.data?.message || "Không thể lấy top sản phẩm bán kém");
    throw err;
  }
},
  // 👈 NEW: Top sản phẩm theo lợi nhuận
  getTopProductsByProfit: async (limit = 5) => {
    try {
      const res = await api.get("/api/orders/top-products-by-profit", { params: { limit } });
      return res.data; // List<Map<productName, totalProfit>>
    } catch (err) {
      message.error(err.response?.data?.message || "Không thể lấy top sản phẩm theo lợi nhuận");
      throw err;
    }
  },
  
  // Lấy danh sách đơn hàng theo userId
  getOrdersByUser: async (userId) => {
    try {
      const res = await api.get(`/api/orders/user/${userId}`);
      return res.data; // ApiResponse<List<OrderResponse>>
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể lấy danh sách đơn hàng của người dùng');
      throw err;
    }
  },

  exportOrdersToExcel: async (filters = {}) => {
    try {
      // Build query params từ filters
      const params = new URLSearchParams();
      
      Object.keys(filters).forEach(key => {
        const value = filters[key];
        if (value !== undefined && value !== null && value !== '') {
          if (Array.isArray(value)) {
            // Xử lý mảng (status, paymentMethod, emails)
            if (value.length > 0) {
              params.append(key, value.join(','));
            }
          } else if (value instanceof Date) {
            // Xử lý Date object
            params.append(key, value.toISOString().split('T')[0]);
          } else {
            params.append(key, value);
          }
        }
      });

      const res = await api.get(`/api/orders/admin/export/excel?${params.toString()}`, {
        responseType: 'blob' // QUAN TRỌNG: để nhận file binary
      });
      
      return res;
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể xuất file Excel');
      throw err;
    }
  },
};


export default adminOrderService;