// src/api/axiosConfig.js
import axios from 'axios';


const API_BASE_URL = 'http://localhost:8081'; 

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    // Các header mặc định khác nếu cần
  },
});


api.interceptors.request.use(
  (config) => {
   
    const token = localStorage.getItem('authToken');

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
      console.log('FormData detected, deleted Content-Type header'); // Debug
    }
    console.log('Request to:', config.url); // Debug: Log URL
    console.log('Request headers:', config.headers); // 👈 Debug: Check Content-Type
    return config; 
  },
  (error) => {
   
    return Promise.reject(error);
  }
);


api.interceptors.response.use(
  (response) => {
   
    return response.data; // Trả về response.data (chính là ApiResponse object từ backend)
  },
  (error) => {
    // Xử lý lỗi response (ví dụ: 401 Unauthorized, 403 Forbidden, 404 Not Found, Backend Exceptions...)

    // Lấy thông tin lỗi từ response của backend nếu có
    const backendError = error.response?.data; // backendError có thể là ApiResponse với message lỗi

    if (backendError && backendError.message) {
      
      console.error('Backend Error:', backendError.message);
     
      return Promise.reject(new Error(backendError.message));
    } else if (error.request) {
      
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