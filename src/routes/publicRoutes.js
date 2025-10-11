// src/routes/publicRoutes.js
// Định nghĩa các route công khai mà bất kỳ ai cũng có thể truy cập.
import HomePage from '../pages/HomePage';

import ProductDetailPage from '../pages/ProductDetailPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import NotFoundPage from '../pages/NotFoundPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import ProductsPage from '../pages/ProductPage';
import AboutPage from '../pages/AboutPage';
import ContactPage from '../pages/ContactPage';
import LoginSuccess from '../pages/LoginSuccess';
import LoginFailure from '../pages/LoginFailure';
// Import các trang public khác nếu có

const publicRoutes = [
  // Trang chủ
  { path: '/', element: <HomePage /> },
  // Danh sách sản phẩm
  { path: '/products', element: <ProductsPage /> },
  // Chi tiết sản phẩm (sử dụng tham số động ':id')
  { path: '/products/:id', element: <ProductDetailPage /> },
  // Trang đăng nhập
  { path: '/login', element: <LoginPage /> },
  // Trang đăng ký
  { path: '/register', element: <RegisterPage /> },

  { path: '/login/success', element: <LoginSuccess /> },

  
  { path: '/login/failure', element: <LoginFailure /> },



  // Trang báo lỗi không có quyền truy cập
  { path: '/unauthorized', element: <UnauthorizedPage /> },
  // Route catch-all cho các đường dẫn không khớp, đặt cuối cùng
  { path: '*', element: <NotFoundPage /> },
  //Trang giới thiêu
  {path: '/about', element: <AboutPage />},
  //Trang liên hệ
  {path: '/contact', element: <ContactPage />},
  //Trang đăng nhập

];

export default publicRoutes;
