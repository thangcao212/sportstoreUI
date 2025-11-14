import React, { useState, useEffect } from 'react';
import {
  Form, Input, Button, Typography, Card, Spin, message, Modal
} from 'antd';
import {
  UserOutlined, LockOutlined, GoogleOutlined, MailOutlined, KeyOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import authService from '../api/authService';
import { useAuth } from '../hooks/useAuth';
import userService from '../api/userService'; // 👈 Thêm service quên mật khẩu

const { Title } = Typography;

const LoginPage = () => {
  const { isAuthenticated, login, isAuthLoading, user, intendedPath } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [form] = Form.useForm();

  // --- Quên mật khẩu ---
  const [isForgotModalVisible, setIsForgotModalVisible] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  // Chuyển hướng nếu đã đăng nhập
  useEffect(() => {
    if (!isAuthLoading && isAuthenticated) {
      const role = user?.role;
      if (intendedPath && intendedPath !== '/login') {
        message.success('Đăng nhập thành công!');
        navigate(intendedPath, { replace: true });
      } else if (role === 'ADMIN') {
        message.success('Chào mừng Admin!');
        navigate('/admin', { replace: true });
      } else {
        message.success('Đăng nhập thành công!');
        navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, isAuthLoading, user, intendedPath, navigate]);

  // Submit form đăng nhập
  const onFinish = async (values) => {
    setIsLoading(true);
    try {
      const response = await authService.login(values);

      if (response?.jwt && response?.role) {
        login(
          response.jwt,
          {
            username: response.username,
            email: values.email,
            role: response.role,
            imageUrl: response.imageUrl,
            id: response.id,
          },
          response.role,
          navigate
        );
      } else {
        message.error('Đăng nhập không thành công. Thiếu JWT hoặc vai trò.');
      }
    } catch (error) {
      message.error(error.message || 'Đăng nhập thất bại.');
    } finally {
      setIsLoading(false);
    }
  };

  // Login Google
  const handleGoogleLogin = () => {
    const googleAuthUrl = 'http://localhost:8081/oauth2/authorization/google';
    window.location.href = googleAuthUrl;
  };

  // --- Xử lý quên mật khẩu ---
  const handleForgotPassword = async () => {
    if (!forgotEmail) {
      message.warning('Vui lòng nhập email.');
      return;
    }

    setOtpLoading(true);
    try {
      const response = await userService.forgotPassword(forgotEmail.trim());
      message.success(response.message);

      // Nếu tài khoản không phải Google → chuyển sang bước nhập OTP
      if (!response.message.includes('Google')) {
        setStep('otp');
      } else {
        Modal.info({
          title: 'Đăng nhập Google',
          content:
            'Tài khoản của bạn đăng nhập bằng Google, vì vậy không thể đặt lại mật khẩu. Hãy dùng nút "Đăng nhập với Google" để vào lại hệ thống.',
        });
        setIsForgotModalVisible(false);
      }
    } catch (error) {
      message.error(error.response?.message || 'Gửi OTP thất bại. Tài khoản này đã đăng kí bằng google hoặc chưa tồn tại');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtpAndReset = async () => {
    if (!otp || !newPassword) {
      message.warning('Vui lòng nhập đầy đủ mã OTP và mật khẩu mới.');
      return;
    }

    setOtpLoading(true);
    try {
      const response = await userService.verifyOtpAndResetPassword({
        email: forgotEmail.trim(),
        otp: otp.trim(),
        newPassword,
      });

      message.success(response.message || 'Đặt lại mật khẩu thành công!');
      setIsForgotModalVisible(false);
      setStep('email');
      setForgotEmail('');
      setOtp('');
      setNewPassword('');
    } catch (error) {
      message.error(error.response?.data?.message || 'Xác minh OTP thất bại.');
    } finally {
      setOtpLoading(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '100vh',
        }}
      >
        <Spin size="large" tip="Đang kiểm tra trạng thái đăng nhập..." />
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
      }}
    >
      <Card style={{ width: 400, padding: 20 }}>
        <Title level={3} style={{ textAlign: 'center' }}>
          Đăng nhập
        </Title>
        <Spin spinning={isLoading}>
          <Form form={form} name="login_form" onFinish={onFinish} layout="vertical">
            <Form.Item
              name="email"
              label="Email"
              rules={[
                { required: true, message: 'Vui lòng nhập Email!' },
                { type: 'email', message: 'Email không hợp lệ!' },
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
              <Button type="link" onClick={() => setIsForgotModalVisible(true)}>
                Quên mật khẩu?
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

      {/* --- Modal Quên Mật Khẩu --- */}
      <Modal
        title="Quên mật khẩu"
        open={isForgotModalVisible}
        onCancel={() => {
          setIsForgotModalVisible(false);
          setStep('email');
          setForgotEmail('');
          setOtp('');
          setNewPassword('');
        }}
        footer={null}
      >
        {step === 'email' && (
          <>
            <Input
              prefix={<MailOutlined />}
              placeholder="Nhập email của bạn"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
            />
            <Button
              type="primary"
              onClick={handleForgotPassword}
              loading={otpLoading}
              style={{ width: '100%', marginTop: 16 }}
            >
              Gửi mã OTP
            </Button>
          </>
        )}

        {step === 'otp' && (
          <>
            <Input
              prefix={<KeyOutlined />}
              placeholder="Nhập mã OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              style={{ marginBottom: 12 }}
            />
            <Input.Password
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu mới"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ marginBottom: 12 }}
            />
            <Button
              type="primary"
              onClick={handleVerifyOtpAndReset}
              loading={otpLoading}
              style={{ width: '100%' }}
            >
              Xác nhận đặt lại mật khẩu
            </Button>
          </>
        )}
      </Modal>
    </div>
  );
};

export default LoginPage;
