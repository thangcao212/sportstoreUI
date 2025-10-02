// src/pages/OrderConfirmationPage.jsx
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Typography, Button, Alert, Tag, Divider, Space, Steps, List, Image, Skeleton , message} from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircleOutlined, UserOutlined, PhoneOutlined, EnvironmentOutlined, ShoppingCartOutlined, CreditCardOutlined, HomeOutlined, TruckOutlined, ClockCircleOutlined } from '@ant-design/icons';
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

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '32px', color: '#1890ff' }}>
          <CheckCircleOutlined style={{ marginRight: '8px', color: '#52c41a' }} />
          Xác nhận đơn hàng #{orderId}
        </Title>

        <Card 
          style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', marginBottom: '24px' }}
          bodyStyle={{ padding: '32px' }}
        >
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
                            <Text type="secondary">Giá: {item.price.toLocaleString()} đ</Text>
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
                    <EnvironmentOutlined /> <strong>Địa chỉ:</strong> {order.street}, {order.fullAddress}
                  </Paragraph>
                  <Paragraph>
                    <CreditCardOutlined /> <strong>Phương thức:</strong> 
                    <Tag color={isCOD ? '#faad14' : '#52c41a'} style={{ marginLeft: '8px' }}>
                      {order.paymentMethod}
                    </Tag>
                  </Paragraph>
                  <Paragraph>
                    <Text type="secondary"><strong>Trạng thái:</strong> 
                      <Tag color="blue" style={{ marginLeft: '8px' }}>{order.status}</Tag>
                    </Text>
                  </Paragraph>
                  <Divider />
                  <Title level={3} style={{ color: '#ff4d4f', margin: 0, textAlign: 'right' }}>
                    {order.totalAmount.toLocaleString()} đ
                  </Title>
                </Space>
              </Card>
            </Col>
          </Row>
        </Card>

        <Card 
          style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          bodyStyle={{ padding: '32px' }}
        >
          {order.notes && (
            <Alert message={`Ghi chú: ${order.notes}`} type="info" showIcon style={{ marginBottom: '16px' }} />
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

          {isSEPay && !isPaid && (
            <Alert
              message="Chờ xác nhận thanh toán"
              description="Vui lòng hoàn tất chuyển khoản. Hệ thống sẽ tự động cập nhật trạng thái sau khi nhận tiền."
              type="warning"
              showIcon
              style={{ marginBottom: '16px' }}
            />
          )}

          {isSEPay && isPaid && (
            <Alert
              message="Thanh toán thành công!"
              description="Đơn hàng đang được xử lý bởi đội ngũ của chúng tôi."
              type="success"
              showIcon
              style={{ marginBottom: '16px' }}
            />
          )}

          <Space style={{ width: '100%', justifyContent: 'center' }}>
            <Button type="primary" onClick={handleViewOrder} icon={<ShoppingCartOutlined />} size="large">
              Xem chi tiết đơn hàng
            </Button>
            <Button onClick={handleBackToHome} icon={<HomeOutlined />} size="large">
              Tiếp tục mua sắm
            </Button>
          </Space>
        </Card>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;