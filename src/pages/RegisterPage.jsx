import React, { useState } from 'react';
import { Form, Input, Button, Typography, Card, Spin, message } from 'antd';
import { UserOutlined, LockOutlined, PhoneOutlined, MailOutlined, GoogleOutlined } from '@ant-design/icons';  // 👈 Thêm GoogleOutlined
import { useNavigate } from 'react-router-dom';
import authService from '../api/authService';

const { Title } = Typography;

const RegisterPage = () => {
  const [form] = Form.useForm();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setIsLoading(true);
    try {
      const response = await authService.register(values);

      const jwt = response?.data?.jwt;
      const role = response?.data?.role;

      if (jwt && role) {
        message.success(response.message || 'Đăng ký thành công!');
        navigate('/login');
      } else {
        message.error('Đăng ký thất bại. Thiếu thông tin xác thực.');
      }
    } catch (error) {
      message.error(error.message || 'Đăng ký thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  // 👈 Hàm handle Google register - redirect đến backend OAuth2 endpoint
  const handleGoogleRegister = () => {
    // Backend config: /oauth2/authorization/google (từ SecurityConfig)
    const googleAuthUrl = 'http://localhost:8081/oauth2/authorization/google';
    console.log('[RegisterPage] Redirecting to Google auth:', googleAuthUrl);
    window.location.href = googleAuthUrl;  // Full redirect để backend handle
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <Card style={{ width: 450, padding: 20 }}>
        <Title level={3} style={{ textAlign: 'center' }}>Đăng ký tài khoản</Title>
        <Spin spinning={isLoading}>
          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item
              name="name"
              label="Họ và tên"
              rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}
            >
              <Input prefix={<UserOutlined />} placeholder="Nguyễn Văn A" />
            </Form.Item>

            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Vui lòng nhập email!' },
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="example@gmail.com" />
            </Form.Item>

            <Form.Item
              name="password"
              label="Mật khẩu"
              rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="******" />
            </Form.Item>

            <Form.Item
              name="phone"
              label="Số điện thoại"
              rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
            >
              <Input prefix={<PhoneOutlined />} placeholder="0123456789" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                Đăng ký
              </Button>
            </Form.Item>

            {/* 👈 Thêm button Google register */}
            <Form.Item>
              <Button 
                type="default" 
                icon={<GoogleOutlined />} 
                onClick={handleGoogleRegister}
                style={{ width: '100%' }}
                block
              >
                Tiếp tục với Google
              </Button>
            </Form.Item>

            <Form.Item>
              <Typography.Text>
                Đã có tài khoản?{' '}
                <Button type="link" onClick={() => navigate('/login')}>
                  Đăng nhập
                </Button>
              </Typography.Text>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    </div>
  );
};

export default RegisterPage;