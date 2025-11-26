// src/routes/customerRoutes.js
// Định nghĩa các route chỉ dành cho người dùng đã đăng nhập (khách hàng).
// Các route này sẽ được bảo vệ bởi ProtectedRoute.
import CartPage from '../pages/CartPage';
import CheckoutPage from '../pages/CheckoutPage'; // Trang thanh toán cần đăng nhập
import ProfilePage from '../pages/ProfilePage';
import OrderHistoryPage from '../pages/OrderHistoryPage';
import OrderDetailPage from '../pages/OrderDetailPage';
import OrderConfirmationPage from '../pages/OrderConfirmationPage';
import PaymentPage from '../pages/PaymentPage';
import WishlistPage from '../pages/WishlistPage';
// Import các trang khác chỉ dành cho user đã đăng nhập

const customerRoutes = [
  // Trang giỏ hàng (thường cần đăng nhập để lưu giỏ hàng lâu dài)
  { path: '/cart', element: <CartPage /> },
  // Trang thanh toán/đặt hàng - YÊU CẦU ĐĂNG NHẬP
  { path: '/checkout', element: <CheckoutPage /> },
  // Trang hồ sơ người dùng
  { path: '/profile', element: <ProfilePage /> },
  // Lịch sử đơn hàng của người dùng
  { path: '/my-orders', element: <OrderHistoryPage /> },
  // Chi tiết đơn hàng cụ thể
  { path: '/my-orders/:id', element: <OrderDetailPage /> },
  { path: '/wishlist', element: <WishlistPage /> },
  // ... các route khác cho user đã đăng nhập
  {  path: '/order-confirmation/:orderId', element: <OrderConfirmationPage /> },
  { path:'/payment/:orderId', element:<PaymentPage/>}   // SEPAY: QR + polling
  
];

export default customerRoutes;
