// src/routes/adminRoutes.js (Updated to include AdminBannerListPage)
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminProductListPage from '../pages/admin/AdminProductListPage';
import AdminCategoryListPage from '../pages/admin/AdminCategoryListPage';
import AdminOrderListPage from '../pages/admin/AdminOrderListPage';
import AdminUserListPage from '../pages/admin/AdminUserListPage';
import AdminCouponListPage from '../pages/admin/AdminCouponListPage';
import AdminBrandListPage from '../pages/admin/AdminBrandListPage';
import AdminReviewListPage from '../pages/admin/AdminReviewListPage';
import AdminChatPage from '../pages/admin/AdminChatPage';
import AdminBannerListPage from '../pages/admin/AdminBannerListPage'; // 👈 New import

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
  { path: '/admin/brands', element: <AdminBrandListPage /> },
  { path: '/admin/reviews', element: <AdminReviewListPage /> },
  { path: '/admin/chats', element: <AdminChatPage /> },
  { path: '/admin/banners', element: <AdminBannerListPage /> }, // 👈 New route
];

export default adminRoutes;