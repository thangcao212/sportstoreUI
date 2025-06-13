// src/components/ProfilePage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import adminUserService from '../api/admin/adminUserService';
import orderService from '../api/orderService';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userResponse = await adminUserService.getCurrentUser();
        setUser(userResponse.data);

        const ordersResponse = await orderService.getUserOrderHistory({ page: 0, size: 10 });
        setOrders(ordersResponse.data);
        setLoading(false);
      } catch (err) {
        setError('Không thể tải dữ liệu. Vui lòng thử lại.');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (loading) {
    return (
      <div
        style={{
          textAlign: 'center',
          fontSize: '18px',
          color: '#2e7d32',
          marginTop: '50px',
          background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
          padding: '20px',
          borderRadius: '10px',
        }}
      >
        Đang tải...
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          textAlign: 'center',
          fontSize: '18px',
          color: '#d32f2f',
          marginTop: '50px',
          background: 'linear-gradient(135deg, #ffebee, #ef9a9a)',
          padding: '20px',
          borderRadius: '10px',
        }}
      >
        {error}
      </div>
    );
  }

  const ordersPerPage = 4; // Hiển thị tối đa 4 đơn hàng mỗi trang
  const indexOfLastOrder = currentPage * ordersPerPage;
  const indexOfFirstOrder = indexOfLastOrder - ordersPerPage;
  const currentOrders = orders.slice(indexOfFirstOrder, indexOfLastOrder);
  const totalPages = Math.ceil(orders.length / ordersPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '50px auto',
        padding: '20px',
        display: 'flex',
        gap: '20px',
        background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
        borderRadius: '15px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
      }}
    >
      {/* Cột trái: Thông tin cá nhân */}
      <div
        style={{
          flex: '1',
          background: 'linear-gradient(135deg, #ffffff, #f5f5f5)',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
          padding: '20px',
          transition: 'transform 0.3s',
        }}
        onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
        onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <h2
          style={{
            textAlign: 'center',
            marginBottom: '20px',
            color: '#2e7d32',
            textShadow: '1px 1px 2px rgba(0, 0, 0, 0.1)',
          }}
        >
          Thông tin cá nhân
        </h2>
        {user && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px',
                background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
                borderRadius: '5px',
                border: '1px solid #a5d6a7',
                transition: 'background 0.3s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#a5d6a7')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #e8f5e9, #c8e6c9)')}
            >
              <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Họ và tên:</span>
              <span style={{ color: '#1b5e20' }}>{user.username}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px',
                background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
                borderRadius: '5px',
                border: '1px solid #a5d6a7',
                transition: 'background 0.3s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#a5d6a7')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #e8f5e9, #c8e6c9)')}
            >
              <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Email:</span>
              <span style={{ color: '#1b5e20' }}>{user.email}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px',
                background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
                borderRadius: '5px',
                border: '1px solid #a5d6a7',
                transition: 'background 0.3s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#a5d6a7')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #e8f5e9, #c8e6c9)')}
            >
              <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Số điện thoại:</span>
              <span style={{ color: '#1b5e20' }}>{user.phone || 'Chưa cung cấp'}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px',
                background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
                borderRadius: '5px',
                border: '1px solid #a5d6a7',
                transition: 'background 0.3s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#a5d6a7')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #e8f5e9, #c8e6c9)')}
            >
              <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Vai trò:</span>
              <span style={{ color: '#1b5e20' }}>{user.role}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '10px',
                background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
                borderRadius: '5px',
                border: '1px solid #a5d6a7',
                transition: 'background 0.3s',
              }}
              onMouseOver={(e) => (e.currentTarget.style.background = '#a5d6a7')}
              onMouseOut={(e) => (e.currentTarget.style.background = 'linear-gradient(135deg, #e8f5e9, #c8e6c9)')}
            >
              <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Địa chỉ:</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {user.addresses && user.addresses.length > 0 ? (
                  user.addresses.map((address, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '8px',
                        background: 'linear-gradient(135deg, #ffffff, #e0f2f1)',
                        borderRadius: '4px',
                        border: '1px solid #b2dfdb',
                      }}
                    >
                      {address.street}, {address.city}, {address.state}, {address.zipCode}, {address.country}
                    </div>
                  ))
                ) : (
                  <span style={{ color: '#1b5e20' }}>Chưa có địa chỉ</span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Cột phải: Lịch sử đơn hàng */}
      <div
        style={{
          flex: '1',
          background: 'linear-gradient(135deg, #ffffff, #f5f5f5)',
          borderRadius: '10px',
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
          padding: '20px',
          transition: 'transform 0.3s',
        }}
        onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
        onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
      >
        <h2
          style={{
            textAlign: 'center',
            marginBottom: '20px',
            color: '#2e7d32',
            textShadow: '1px 1px 2px rgba(0, 0, 0, 0.1)',
          }}
        >
          Lịch sử đơn hàng
        </h2>
        {currentOrders.length > 0 ? (
          <div>
            {Array.from({ length: Math.ceil(currentOrders.length / 2) }, (_, rowIndex) => (
              <div
                key={rowIndex}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '20px',
                  gap: '10px',
                }}
              >
                {currentOrders.slice(rowIndex * 2, rowIndex * 2 + 2).map((order) => (
                  <div
                    key={order.orderId}
                    style={{
                      flex: '1',
                      background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
                      borderRadius: '5px',
                      border: '1px solid #a5d6a7',
                      padding: '15px',
                      transition: 'transform 0.3s, box-shadow 0.3s',
                    }}
                    onMouseOver={(e) => {
                      e.currentTarget.style.transform = 'scale(1.01)';
                      e.currentTarget.style.boxShadow = '0 4px 15px rgba(76, 175, 80, 0.3)';
                    }}
                    onMouseOut={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <h3 style={{ color: '#388e3c', marginBottom: '10px' }}>Đơn hàng #{order.orderId}</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Ngày đặt:</span>
                        <span style={{ color: '#1b5e20' }}>
                          {new Date(order.orderDate).toLocaleString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Tổng tiền:</span>
                        <span style={{ color: '#1b5e20' }}>
                          {order.totalAmount.toLocaleString('vi-VN')} VND
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Trạng thái:</span>
                        <span style={{ color: '#1b5e20' }}>{order.status}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Phương thức thanh toán:</span>
                        <span style={{ color: '#1b5e20' }}>{order.paymentMethod}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Trạng thái thanh toán:</span>
                        <span style={{ color: '#1b5e20' }}>{order.paymentStatus}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Số theo dõi:</span>
                        <span style={{ color: '#1b5e20' }}>{order.trackingNumber || 'Chưa có'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Ghi chú:</span>
                        <span style={{ color: '#1b5e20' }}>{order.notes || 'Không có ghi chú'}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Người nhận:</span>
                        <span style={{ color: '#1b5e20' }}>{order.shippingRecipientName}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Số điện thoại:</span>
                        <span style={{ color: '#1b5e20' }}>{order.shippingPhone}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Địa chỉ giao:</span>
                        <span style={{ color: '#1b5e20' }}>
                          {`${order.shippingStreet}, ${order.shippingWard}, ${order.shippingDistrict}, ${order.shippingCity}`}
                        </span>
                      </div>
                      <div style={{ marginTop: '10px' }}>
                        <span style={{ fontWeight: 'bold', color: '#2e7d32' }}>Sản phẩm:</span>
                        <ul style={{ listStyle: 'none', padding: '0', marginTop: '5px' }}>
                          {order.items.map((item) => (
                            <li
                              key={item.orderItemId}
                              style={{
                                background: 'linear-gradient(135deg, #f1f8e9, #dcedc8)',
                                padding: '8px',
                                borderRadius: '4px',
                                marginBottom: '5px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                border: '1px solid #c5e1a5',
                                transition: 'transform 0.3s',
                              }}
                              onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
                              onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                            >
                              <img
                                src={item.productImageUrl}
                                alt={item.productName}
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  objectFit: 'cover',
                                  borderRadius: '4px',
                                }}
                              />
                              <div style={{ flex: '1' }}>
                                <div style={{ color: '#1b5e20', fontWeight: 'bold' }}>{item.productName}</div>
                                <div style={{ color: '#1b5e20', fontSize: '14px' }}>
                                  Số lượng: {item.quantity}
                                </div>
                                <div style={{ color: '#1b5e20', fontSize: '14px' }}>
                                  Giá: {item.price.toLocaleString('vi-VN')} VND
                                </div>
                                <div style={{ color: '#1b5e20', fontSize: '14px' }}>
                                  Tổng: {(item.price * item.quantity).toLocaleString('vi-VN')} VND
                                </div>
                                <div style={{ color: '#1b5e20', fontSize: '14px' }}>
                                  Kích thước: {item.size || 'Không có'}
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
            {totalPages > 1 && (
              <div style={{ textAlign: 'center', marginTop: '15px' }}>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      style={{
                        padding: '8px 12px',
                        background:
                          page === currentPage
                            ? '#388e3c'
                            : 'linear-gradient(135deg, #81c784, #66bb6a)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '5px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                        transition: 'all 0.3s',
                      }}
                      onClick={() => paginate(page)}
                      onMouseOver={(e) => (e.target.style.background = '#2e7d32')}
                      onMouseOut={(e) =>
                        (e.target.style.background =
                          page === currentPage ? '#388e3c' : 'linear-gradient(135deg, #81c784, #66bb6a)')
                      }
                    >
                      {page}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              textAlign: 'center',
              color: '#1b5e20',
              background: 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
              padding: '15px',
              borderRadius: '5px',
              border: '1px solid #a5d6a7',
            }}
          >
            Chưa có đơn hàng nào
          </div>
        )}
      </div>

      {/* Nút Đăng xuất */}
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <button
          style={{
            padding: '12px 25px',
            background: 'linear-gradient(135deg, #388e3c, #2e7d32)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
            transition: 'all 0.3s',
          }}
          onClick={handleLogout}
          onMouseOver={(e) => {
            e.target.style.background = 'linear-gradient(135deg, #2e7d32, #1b5e20)';
            e.target.style.transform = 'scale(1.05)';
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'linear-gradient(135deg, #388e3c, #2e7d32)';
            e.target.style.transform = 'scale(1)';
          }}
        >
          Đăng xuất
        </button>
      </div>
    </div>
  );
};

export default ProfilePage;