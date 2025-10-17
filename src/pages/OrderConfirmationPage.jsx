// src/pages/OrderConfirmationPage.jsx (Updated - Enhanced with full order details: breakdown totals, coupon info, shipping fee, original total, discount; improved layout for clarity)
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Button, Alert, Tag, Divider, Space, Steps, List, Image, Skeleton, message } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircleOutlined, UserOutlined, PhoneOutlined, EnvironmentOutlined, ShoppingCartOutlined, CreditCardOutlined, HomeOutlined, TruckOutlined, ClockCircleOutlined, QrcodeOutlined } from '@ant-design/icons';
import orderService from '../api/orderService';

const { Title, Paragraph, Text } = Typography;

const OrderConfirmationPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  const fetchOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await orderService.getOrderDetails(orderId);
      setOrder(response);
    } catch (error) {
      message.error('Không thể tải chi tiết đơn hàng');
      navigate('/my-orders');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '24px' }}>
        <Skeleton active paragraph={{ rows: 4 }} />
      </div>
    );
  }

  if (!order) {
    return (
      <Alert
        message="Không tìm thấy đơn hàng"
        description="Vui lòng kiểm tra lại hoặc quay về lịch sử đơn hàng."
        type="error"
        action={
          <Button onClick={() => navigate('/my-orders')} size="small">
            Xem lịch sử
          </Button>
        }
        style={{ maxWidth: '600px', margin: '20px auto' }}
      />
    );
  }

  const isCOD = order.paymentMethod === 'COD';
  const isSEPay = order.paymentMethod === 'SEPAY';
  const isPaid = order.paymentStatus === 'PAID';
  const currentStep = order.status === 'WAITING_FOR_PAYMENT' ? 0 : order.status === 'PROCESSING' ? 1 : order.status === 'SHIPPED' ? 2 : order.status === 'DELIVERED' ? 3 : 4;

  const steps = [
    { title: 'Chờ thanh toán', icon: <ClockCircleOutlined />, status: currentStep >= 0 ? 'finish' : 'wait' },
    { title: 'Xử lý đơn hàng', icon: <ShoppingCartOutlined />, status: currentStep >= 1 ? 'finish' : currentStep === 1 ? 'process' : 'wait' },
    { title: 'Đang giao hàng', icon: <TruckOutlined />, status: currentStep >= 2 ? 'finish' : currentStep === 2 ? 'process' : 'wait' },
    { title: 'Đã giao hàng', icon: <CheckCircleOutlined />, status: currentStep >= 3 ? 'finish' : currentStep === 3 ? 'process' : 'wait' },
    { title: 'Hoàn tất', icon: <CheckCircleOutlined style={{ color: 'green' }} />, status: currentStep === 4 ? 'finish' : 'wait' },
  ];

  const handleBackToHome = () => navigate('/');
  const handleViewOrder = () => navigate(`/my-orders/${orderId}`);

  // Breakdown totals - FULL INFO
  const subtotal = order.originalTotalAmount || (order.totalAmount + (order.discountAmount || 0) + (order.shippingFee || 0));  // Reconstruct if missing
  const shipFee = order.shippingFee || 0;
  const discount = order.discountAmount || 0;
  const savings = discount;  // Total saved

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '32px', color: '#1890ff' }}>
          <CheckCircleOutlined style={{ marginRight: '8px', color: '#52c41a' }} />
          Xác nhận đơn hàng #{orderId}
        </Title>

        <Row gutter={[32, 32]}>
          <Col xs={24} lg={16}>
            <Steps 
              current={currentStep} 
              items={steps}
              size="small"
              style={{ marginBottom: '24px' }}
            />

            <Card 
              title={
                <Space>
                  <ShoppingCartOutlined style={{ color: '#1890ff' }} />
                  <Text strong>Chi tiết sản phẩm</Text>
                </Space>
              } 
              style={{ borderRadius: '8px' }}
              bodyStyle={{ padding: '24px' }}
            >
              <List
                dataSource={order.items || []}
                renderItem={(item) => (
                  <List.Item style={{ padding: '12px 0' }}>
                    <Row style={{ width: '100%' }}>
                      <Col span={6}>
                        {item.productImageUrl && (
                          <Image
                            src={item.productImageUrl}
                            alt={item.productName}
                            width={60}
                            preview={false}
                            style={{ borderRadius: '4px' }}
                          />
                        )}
                      </Col>
                      <Col span={18}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                          <Text strong>{item.productName}</Text>
                          <Text type="secondary">Kích thước: {item.size || 'Mặc định'} | Số lượng: {item.quantity}</Text>
                          <Text type="secondary">Giá đơn vị: {item.price.toLocaleString()} đ</Text>
                          <Text strong>Thành tiền: {(item.price * item.quantity).toLocaleString()} đ</Text>
                        </Space>
                      </Col>
                    </Row>
                  </List.Item>
                )}
              />
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card 
              style={{ borderRadius: '8px', height: 'fit-content' }}
              bodyStyle={{ padding: '24px' }}
            >
              <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                <Paragraph>
                  <UserOutlined /> <strong>Người nhận:</strong> {order.recipientName}
                </Paragraph>
                <Paragraph>
                  <PhoneOutlined /> <strong>Điện thoại:</strong> {order.phone}
                </Paragraph>
                <Paragraph>
                  <EnvironmentOutlined /> <strong>Địa chỉ giao:</strong> {order.deliveryAddress || `${order.street}, ${order.fullAddress}`}
                </Paragraph>
                <Paragraph>
                  <CreditCardOutlined /> <strong>Phương thức thanh toán:</strong> 
                  <Tag color={isCOD ? '#faad14' : '#52c41a'} style={{ marginLeft: '8px' }}>
                    {order.paymentMethod}
                  </Tag>
                </Paragraph>
                <Paragraph>
                  <Text type="secondary"><strong>Trạng thái đơn hàng:</strong> 
                    <Tag color="blue" style={{ marginLeft: '8px' }}>{order.status}</Tag>
                  </Text>
                </Paragraph>
                <Paragraph>
                  <Text type="secondary"><strong>Trạng thái thanh toán:</strong> 
                    <Tag color={isPaid ? 'green' : 'orange'} style={{ marginLeft: '8px' }}>
                      {order.paymentStatus}
                    </Tag>
                  </Text>
                </Paragraph>

                {/* FULL: Coupon display if applied */}
                {order.couponCode && (
                  <Paragraph>
                    <Tag color="green" style={{ marginLeft: '8px' }}>
                      Mã giảm giá: {order.couponCode} (-{discount.toLocaleString()} đ)
                    </Tag>
                  </Paragraph>
                )}

                <Divider />

                {/* FULL BREAKDOWN: Accurate totals with labels */}
                <div style={{ textAlign: 'right' }}>
                  <div style={{ marginBottom: 4 }}>
                    <Text>Tạm tính (sản phẩm):</Text>
                    <Text strong style={{ display: 'block' }}>{(subtotal - shipFee).toLocaleString()} đ</Text>
                  </div>
                  <div style={{ marginBottom: 4 }}>
                    <Text>Phí vận chuyển:</Text>
                    <Text strong style={{ display: 'block' }}>{shipFee.toLocaleString()} đ</Text>
                  </div>
                  {discount > 0 && (
                    <div style={{ marginBottom: 4, color: '#52c41a' }}>
                      <Text>Giảm giá (tổng):</Text>
                      <Text strong style={{ display: 'block' }}>-{discount.toLocaleString()} đ</Text>
                    </div>
                  )}
                  <Divider style={{ margin: '8px 0' }} />
                  <div style={{ fontSize: '18px', color: '#262626', fontWeight: 'bold', marginBottom: 8 }}>
                    <Text>Tổng tiền cần thanh toán:</Text>
                    <span style={{ color: '#ff4d4f', display: 'block', fontSize: '20px' }}>{order.totalAmount.toLocaleString()} đ</span>
                  </div>
                  {savings > 0 && (
                    <div style={{ textAlign: 'center', color: '#52c41a', fontWeight: 'bold' }}>
                      Bạn đã tiết kiệm: {savings.toLocaleString()} đ so với giá gốc!
                    </div>
                  )}
                </div>
              </Space>
            </Card>
          </Col>
        </Row>
        </div>
      {/* </Card> */}

      <Card 
        style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
        bodyStyle={{ padding: '32px' }}
      >
        {order.notes && (
          <Alert message={`Ghi chú đơn hàng: ${order.notes}`} type="info" showIcon style={{ marginBottom: '16px' }} />
        )}

        {isCOD && (
          <Alert
            message="Thanh toán COD thành công!"
            description="Đơn hàng đã được xác nhận. Nhân viên giao hàng sẽ liên hệ để giao và thu tiền khi nhận hàng."
            type="success"
            showIcon
            style={{ marginBottom: '16px' }}
          />
        )}

        {isSEPay && !isPaid && order.qrCodeUrl && (
          <Alert
            message="Chờ xác nhận thanh toán"
            description="Vui lòng hoàn tất chuyển khoản theo thông tin dưới đây. Hệ thống sẽ tự động cập nhật trạng thái sau khi nhận tiền."
            type="warning"
            showIcon
            style={{ marginBottom: '16px' }}
          >
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <QrcodeOutlined style={{ fontSize: '48px', color: '#1890ff', marginBottom: '8px' }} />
              <img src={order.qrCodeUrl} alt="QR Code Thanh Toán" style={{ width: '150px', height: '150px', borderRadius: '8px' }} />
              <Paragraph style={{ marginTop: '8px', textAlign: 'left' }}>
                <strong>Thông tin chuyển khoản:</strong><br />
                <strong>Ngân hàng:</strong> {order.bankInfo?.bankName || 'VietinBank'}<br />
                <strong>Số tài khoản:</strong> {order.bankInfo?.accountNumber || '109874753814'}<br />
                <strong>Chủ tài khoản:</strong> {order.bankInfo?.accountHolder || 'CAO CHIEN THANG'}<br />
                <strong>Nội dung chuyển:</strong> {order.bankInfo?.transferContent || `SEVQR TKPCCT DH${orderId}`} (Số tiền: {order.totalAmount.toLocaleString()} đ)
              </Paragraph>
            </div>
          </Alert>
        )}

        {isSEPay && isPaid && (
          <Alert
            message="Thanh toán thành công!"
            description="Đơn hàng đang được xử lý bởi đội ngũ của chúng tôi. Cảm ơn bạn đã mua sắm!"
            type="success"
            showIcon
            style={{ marginBottom: '16px' }}
          />
        )}

        <Space style={{ width: '100%', justifyContent: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <Button type="primary" onClick={handleViewOrder} icon={<ShoppingCartOutlined />} size="large">
            Xem chi tiết đơn hàng
          </Button>
          <Button onClick={handleBackToHome} icon={<HomeOutlined />} size="large">
            Tiếp tục mua sắm
          </Button>
        </Space>
      </Card>
    </div>
  );
};

export default OrderConfirmationPage;