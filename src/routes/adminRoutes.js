// src/routes/adminRoutes.js
// Định nghĩa các route chỉ dành cho người dùng có quyền Admin.
// Các route này sẽ được bảo vệ bởi AdminRoute (là ProtectedRoute với role ADMIN).
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminProductListPage from '../pages/admin/AdminProductListPage';
import AdminCategoryListPage from '../pages/admin/AdminCategoryListPage';
import AdminOrderListPage from '../pages/admin/AdminOrderListPage';
import AdminUserListPage from '../pages/admin/AdminUserListPage';
import AdminCouponListPage from '../pages/admin/AdminCouponListPage';
import AdminBrandListPage from '../pages/admin/AdminBrandListPage';
import AdminReviewListPage from '../pages/admin/AdminReviewListPage';  // 👈 Import trang mới
import AdminChatPage from '../pages/admin/AdminChatPage';

// Import các trang khác chỉ dành cho Admin

const adminRoutes = [
  // Dashboard Admin
  { path: '/admin', element: <AdminDashboardPage /> },
  // Quản lý sản phẩm
  { path: '/admin/products', element: <AdminProductListPage /> },
   // Quản lý danh mục
  { path: '/admin/categories', element: <AdminCategoryListPage /> },
  // Quản lý đơn hàng
  { path: '/admin/orders', element: <AdminOrderListPage /> },
 
  // Quản lý người dùng
  { path: '/admin/users', element: <AdminUserListPage /> },
  // ... các route khác cho Admin
  { path: '/admin/coupons', element: <AdminCouponListPage /> },
  {path: '/admin/brands', element: <AdminBrandListPage /> },
  { path: '/admin/reviews', element: <AdminReviewListPage /> },  // 👈 Thêm route mới
  { path: '/admin/chats', element: <AdminChatPage /> },
];

export default adminRoutes;