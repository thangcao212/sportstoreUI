// src/pages/PaymentPage.jsx
import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Button, Spin, Alert, Typography, Image, Divider, Progress, Tag, message, Space } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { QrcodeOutlined, BankOutlined, UserOutlined, PhoneOutlined, EnvironmentOutlined,HomeOutlined, ClockCircleOutlined, CheckCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons';
import orderService from '../api/orderService';

const { Title, Paragraph, Text } = Typography;

const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [checkoutData, setCheckoutData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('PENDING');
  const [pollingInterval, setPollingInterval] = useState(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [notified, setNotified] = useState(false);

  useEffect(() => {
    fetchCheckoutDetails();
    const interval = setInterval(checkPaymentStatus, 5000); // Poll mỗi 5s
    setPollingInterval(interval);

    // Timer cho thời gian chờ
    const timer = setInterval(() => {
      setTimeElapsed((prev) => prev + 5);
    }, 5000);

    return () => {
      if (pollingInterval) clearInterval(pollingInterval);
      if (timer) clearInterval(timer);
    };
  }, [orderId]);

  const fetchCheckoutDetails = async () => {
    try {
      setLoading(true);
      const response = await orderService.getCheckoutDetails(orderId);
      const data = response;
      setCheckoutData(data);
      setPaymentStatus(data.paymentStatus || 'PENDING');
    } catch (error) {
      message.error('Không thể tải thông tin thanh toán');
      navigate('/my-orders');
    } finally {
      setLoading(false);
    }
  };

  const checkPaymentStatus = async () => {
  try {
    const response = await orderService.checkPaymentStatus(orderId);
    const status = response.paymentStatus;
    setPaymentStatus(status);

    if (status === 'PAID') {
      if (!notified) {
        message.success('Thanh toán thành công! Đơn hàng đang được xử lý.');
        setNotified(true); // ✅ Đánh dấu đã báo
        clearInterval(pollingInterval);
        setTimeout(() => navigate(`/order-confirmation/${orderId}`), 2000);
      }
    }
  } catch (error) {
    console.error('Error checking payment status:', error);
  }
};

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spin size="large" tip="Đang tải thông tin thanh toán..." />
      </div>
    );
  }

  if (!checkoutData || checkoutData.paymentMethod !== 'SEPAY') {
    return (
      <Alert
        message="Lỗi"
        description="Trang này chỉ dành cho thanh toán SEPAY. Vui lòng quay lại lịch sử đơn hàng."
        type="error"
        action={
          <Button onClick={() => navigate('/my-orders')} size="small">
            Xem đơn hàng
          </Button>
        }
        style={{ maxWidth: '600px', margin: '20px auto' }}
      />
    );
  }

  const isPaid = paymentStatus === 'PAID';
  const statusColor = isPaid ? 'green' : 'blue';
  const statusIcon = isPaid ? <CheckCircleOutlined /> : <ClockCircleOutlined />;
  const statusText = isPaid ? 'Đã thanh toán' : `Đang chờ thanh toán (${(timeElapsed / 60).toFixed(0)} phút)`;

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '32px', color: '#1890ff' }}>
          <QrcodeOutlined style={{ marginRight: '8px' }} />
          Thanh toán đơn hàng #{orderId}
        </Title>

        <Card 
          style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
          bodyStyle={{ padding: '32px' }}
        >
          <Row gutter={[32, 32]}>
            <Col xs={24} lg={14}>
              <Card 
                title={
                  <Space>
                    <BankOutlined style={{ color: '#52c41a' }} />
                    <Text strong>Thông tin chuyển khoản</Text>
                  </Space>
                } 
                style={{ borderRadius: '8px', marginBottom: '16px' }}
                bodyStyle={{ padding: '24px' }}
              >
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  <Paragraph>
                    <UserOutlined /> <strong>Chủ tài khoản:</strong> {checkoutData.bankInfo?.accountHolder || 'CAO CHIEN THANG'}
                  </Paragraph>
                  <Paragraph>
                    <BankOutlined /> <strong>Ngân hàng:</strong> {checkoutData.bankInfo?.bankName || 'VietinBank'}
                  </Paragraph>
                  <Paragraph>
                    <Text code>{checkoutData.bankInfo?.accountNumber || '109874753814'}</Text>
                  </Paragraph>
                  <Paragraph>
                    <Text type="secondary"><strong>Số tiền:</strong> {checkoutData.totalAmount?.toLocaleString()} VNĐ</Text>
                  </Paragraph>
                  <Paragraph>
                    <Text type="secondary"><strong>Nội dung chuyển khoản:</strong> {checkoutData.bankInfo?.transferContent || 'SEVQR TKPCCT DH' + orderId}</Text>
                  </Paragraph>
                </Space>
              </Card>

              <Card 
                title={
                  <Space>
                    <QrcodeOutlined style={{ color: '#1890ff' }} />
                    <Text strong>Mã QR thanh toán</Text>
                  </Space>
                } 
                style={{ borderRadius: '8px' }}
                bodyStyle={{ padding: '24px', textAlign: 'center' }}
              >
                <Image
                  width={250}
                  src={checkoutData.qrCodeUrl}
                  alt="QR Code Thanh Toán"
                  preview={false}
                  style={{ border: '1px solid #d9d9d9', borderRadius: '8px' }}
                />
                <Paragraph type="secondary" style={{ marginTop: '16px' }}>
                  Quét mã QR bằng ứng dụng ngân hàng để thanh toán nhanh chóng.
                </Paragraph>
              </Card>
            </Col>

            <Col xs={24} lg={10}>
              <Card 
                style={{ borderRadius: '8px', height: '100%' }}
                bodyStyle={{ padding: '24px' }}
              >
                <Space direction="vertical" size="large" style={{ width: '100%', textAlign: 'center' }}>
                  <div style={{ fontSize: '48px', color: statusColor }}>{statusIcon}</div>
                  <Title level={4} style={{ color: statusColor, margin: 0 }}>{statusText}</Title>
                  
                  <Progress 
                    percent={isPaid ? 100 : (timeElapsed / 300 * 100)} // 5 phút timeout giả định
                    status={isPaid ? 'success' : 'active'}
                    strokeColor={isPaid ? '#52c41a' : '#1890ff'}
                    style={{ margin: '16px 0' }}
                  />

                  <Tag color={statusColor} style={{ fontSize: '16px', padding: '8px 16px' }}>
                    {isPaid ? 'Hoàn tất' : 'Đang xử lý'}
                  </Tag>

                  <Alert
                    message={
                      isPaid 
                        ? 'Thanh toán thành công!' 
                        : 'Hướng dẫn thanh toán'
                    }
                    description={
                      isPaid 
                        ? 'Đơn hàng của bạn đang được xử lý. Chúng tôi sẽ cập nhật trạng thái sớm.'
                        : 'Vui lòng chuyển khoản theo thông tin trên. Hệ thống sẽ tự động xác nhận sau 1-2 phút.'
                    }
                    type={isPaid ? 'success' : 'info'}
                    showIcon
                    style={{ marginTop: '16px' }}
                  />

                  <Divider />

                  <Space>
                    <Button 
                      type="primary" 
                      onClick={checkPaymentStatus}
                      loading={!isPaid}
                      icon={<ClockCircleOutlined />}
                      disabled={isPaid}
                    >
                      Kiểm tra ngay
                    </Button>
                    <Button onClick={() => navigate('/my-orders')} icon={<HomeOutlined />}>
                      Xem đơn hàng
                    </Button>
                  </Space>
                </Space>
              </Card>
            </Col>
          </Row>
        </Card>
      </div>
    </div>
  );
};

export default PaymentPage;