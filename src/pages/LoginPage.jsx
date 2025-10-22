// src/pages/LoginPage.jsx (Cập nhật file hiện tại - chỉ thêm button Google, không đổi logic khác)
import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Typography, Card, Spin, message } from 'antd';
import { UserOutlined, LockOutlined, GoogleOutlined } from '@ant-design/icons';  // 👈 Thêm GoogleOutlined
import { useNavigate } from 'react-router-dom';
import authService from '../api/authService';
import { useAuth } from '../hooks/useAuth';
import { i } from 'framer-motion/client';

const { Title } = Typography;

const LoginPage = () => {
  const { isAuthenticated, login, isAuthLoading, user, intendedPath } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [form] = Form.useForm();

  // Chuyển hướng nếu đã đăng nhập
  useEffect(() => {
    console.log('[LoginPage useEffect] isAuthenticated:', isAuthenticated);
    console.log('[LoginPage useEffect] isAuthLoading:', isAuthLoading);
    console.log('[LoginPage useEffect] user:', user);
    console.log('[LoginPage useEffect] intendedPath:', intendedPath);

    if (!isAuthLoading && isAuthenticated) {
      const role = user?.role;
      if (intendedPath && intendedPath !== '/login') {
        // Ưu tiên intendedPath nếu có
        message.success('Đăng nhập thành công!');
        navigate(intendedPath, { replace: true });
      } else if (role === 'ADMIN') {
        // Chuyển hướng đến /admin cho ADMIN nếu không có intendedPath
        message.success('Chào mừng Admin!');
        navigate('/admin', { replace: true });
      } else {
        // Chuyển hướng đến trang chủ cho các vai trò khác
        message.success('Đăng nhập thành công!');
        navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, isAuthLoading, user, intendedPath, navigate]);

  // Submit form đăng nhập
  const onFinish = async (values) => {
    setIsLoading(true);
    console.log('[LoginPage] Submitting login form with:', values);

    try {
      const response = await authService.login(values);
      console.log('[LoginPage] API response:', response);

      if (response?.jwt && response?.role) {
        // Gọi hàm login với navigate để xử lý intendedPath
        login(response.jwt, {username: response.username, email: values.email, role: response.role,imageUrl: response.imageUrl, id: response.id }, response.role, navigate);
        
      } else {
        message.error('Đăng nhập không thành công. Thiếu JWT hoặc vai trò.');
        console.warn('[LoginPage] Thiếu jwt hoặc role trong response:', response);
      }
    } catch (error) {
      console.error('[LoginPage] Lỗi đăng nhập:', error);
      message.error(error.message || 'Đăng nhập thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  // 👈 Hàm handle Google login - redirect đến backend OAuth2 endpoint
  const handleGoogleLogin = () => {
    // Backend config: /oauth2/authorization/google (từ SecurityConfig)
    const googleAuthUrl = 'http://localhost:8081/oauth2/authorization/google';
    console.log('[LoginPage] Redirecting to Google auth:', googleAuthUrl);
    window.location.href = googleAuthUrl;  // Full redirect để backend handle
  };

  if (isAuthLoading) {
    return (
      <div style={{
        display: 'flex', justifyContent: 'center',
        alignItems: 'center', minHeight: '100vh'
      }}>
        <Spin size="large" tip="Đang kiểm tra trạng thái đăng nhập..." />
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex', justifyContent: 'center',
      alignItems: 'center', minHeight: '100vh'
    }}>
      <Card style={{ width: 400, padding: 20 }}>
        <Title level={3} style={{ textAlign: 'center' }}>Đăng nhập</Title>
        <Spin spinning={isLoading}>
          <Form
            form={form}
            name="login_form"
            onFinish={onFinish}
            layout="vertical"
          >
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Vui lòng nhập Email!' },
                { type: 'email', message: 'Email không hợp lệ!' }
              ]}
            >
              <Input prefix={<UserOutlined />} placeholder="Email" />
            </Form.Item>

            <Form.Item
              name="password"
              label="Mật khẩu"
              rules={[{ required: true, message: 'Vui lòng nhập Mật khẩu!' }]}
            >
              <Input.Password prefix={<LockOutlined />} placeholder="Mật khẩu" />
            </Form.Item>

            <Form.Item>
              <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
                Đăng nhập
              </Button>
            </Form.Item>

            {/* 👈 Thêm button Google login */}
            <Form.Item>
              <Button 
                type="default" 
                icon={<GoogleOutlined />} 
                onClick={handleGoogleLogin}
                style={{ width: '100%' }}
                block
              >
                Đăng nhập với Google
              </Button>
            </Form.Item>

            <Form.Item>
              <Typography.Text>
                Chưa có tài khoản?{' '}
                <Button type="link" onClick={() => navigate('/register')}>
                  Đăng ký ngay!
                </Button>
              </Typography.Text>
            </Form.Item>
          </Form>
        </Spin>
      </Card>
    </div>
  );
};

export default LoginPage; 