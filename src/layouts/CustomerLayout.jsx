// src/layouts/CustomerLayout.jsx
// Layout chung cho các trang khách hàng (public và authenticated).
import React from 'react';
import { Outlet } from 'react-router-dom'; // Import Outlet để render nội dung route con
import Header from '../layouts/customerHeader/CustomerHeader'; // Import Header của bạn
import Footer from '../layouts/Footer'; // Import Footer của bạn
import CustomerHeader from '../layouts/customerHeader/CustomerHeader';
// Import các component layout chung khác nếu có

const CustomerLayout = () => {
  return (
    <div className="customer-layout"> {/* Thêm class cho styling */}
      {/* Header chung cho trang khách hàng */}
      <CustomerHeader />

      {/* Phần nội dung chính của trang */}
      {/* <Outlet /> sẽ render component của route con khớp với đường dẫn */}
      <main className="customer-main-content" style={{ padding: '20px', minHeight: 'calc(100vh - 120px)' }}> {/* Thêm padding và minHeight để footer luôn ở cuối trang */}
        <Outlet />
      </main>

      {/* Footer chung cho trang khách hàng */}
      <Footer />
    </div>
  );
};

export default CustomerLayout;
