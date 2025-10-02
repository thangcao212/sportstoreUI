import axios from 'axios';

const API_BASE_URL =  'http://localhost:8081';
console.log('API_BASE_URL loaded:', API_BASE_URL);
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,  // 10s timeout cho ngrok (chậm hơn localhost)
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log('Request to:', config.url);  // Debug: Log URL
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    console.log('Response:', response.data);  // Debug: Log data
    return response.data;  // Trả data trực tiếp (ApiResponse.data)
  },
  (error) => {
    console.error('Full error:', error.response);  // Debug full error
    const backendError = error.response?.data;
    if (backendError && backendError.message) {
      return Promise.reject(new Error(backendError.message));
    } else if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Timeout: Kết nối chậm (ngrok?), thử lại'));
    } else if (error.request) {
      return Promise.reject(new Error('Network Error: Không kết nối được server'));
    } else {
      return Promise.reject(new Error('Request Error: Lỗi không xác định'));
    }
  }
);

export default api;