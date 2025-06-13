// src/api/axiosConfig.js
import axios from 'axios';


const API_BASE_URL = 'http://localhost:8081'; // Sử dụng localhost:8080 làm mặc định nếu không có biến môi trường

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    // Các header mặc định khác nếu cần
  },
});

// --- Interceptor cho Request ---
// Tự động gắn JWT token vào header 'Authorization' cho mỗi request
api.interceptors.request.use(
  (config) => {
    // Lấy token từ localStorage hoặc nơi bạn lưu token (ví dụ: Context API state, Redux store)
    // Lưu ý: Đọc từ localStorage là cách phổ biến để interceptor truy cập token
    const token = localStorage.getItem('authToken');

    if (token) {
      // Gắn token vào header Authorization theo định dạng "Bearer <token>"
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config; // Trả về cấu hình request đã cập nhật
  },
  (error) => {
    // Xử lý lỗi request
    return Promise.reject(error);
  }
);

// --- Interceptor cho Response ---
// Xử lý định dạng Response chung (ApiResponse) và lỗi từ backend
api.interceptors.response.use(
  (response) => {
    // Backend trả về định dạng ApiResponse { message, data, status, timestamp }
    // Ta chỉ quan tâm đến phần 'data' và 'message', 'status' có thể lấy từ response.status
    // Hoặc bạn có thể trả về toàn bộ response.data để component/service xử lý message và status
    return response.data; // Trả về response.data (chính là ApiResponse object từ backend)
  },
  (error) => {
    // Xử lý lỗi response (ví dụ: 401 Unauthorized, 403 Forbidden, 404 Not Found, Backend Exceptions...)

    // Lấy thông tin lỗi từ response của backend nếu có
    const backendError = error.response?.data; // backendError có thể là ApiResponse với message lỗi

    if (backendError && backendError.message) {
      // Log hoặc xử lý message lỗi cụ thể từ backend
      console.error('Backend Error:', backendError.message);
      // Bạn có thể throw một Error mới với message từ backend để component xử lý dễ hơn
      return Promise.reject(new Error(backendError.message));
    } else if (error.request) {
      // Yêu cầu đã được gửi nhưng không nhận được phản hồi (ví dụ: mất mạng)
      console.error('Network Error:', error.message);
       return Promise.reject(new Error('Network Error: Could not connect to the server.'));
    } else {
      // Các lỗi khác khi thiết lập request
      console.error('Request Error:', error.message);
       return Promise.reject(new Error('Request Error: An unexpected error occurred.'));
    }
  }
);

export default api; // Export instance Axios đã cấu hình