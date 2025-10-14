// src/pages/LoginSuccess.jsx
import React, { useEffect, useState } from 'react';
import { Spin, message } from 'antd';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const LoginSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, isAuthLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthLoading) {
      const token = searchParams.get('token');
      const role = searchParams.get('role');
      const username = searchParams.get('username');
      const imageUrl = searchParams.get('imageUrl'); // 👈 Thêm: lấy image từ query params

      console.log('[LoginSuccess] Parsed params:', {
        token: token ? 'present' : 'missing',
        role,
        username,
        imageUrl: imageUrl ? 'present' : 'missing',
      });

      if (token && role && username) {
        const userData = {
          username,
          email: 'from_google',
          role,
          imageUrl, // 👈 Thêm: lưu image vào userData
        };

        login(token, userData, role, navigate);
        message.success(`Đăng nhập Google thành công! Chào ${username}`);
      } else {
        console.error('[LoginSuccess] Missing token, role, username or imageUrl in query params');
        message.error('Lỗi xác thực Google. Vui lòng thử lại.');
        navigate('/login', { replace: true });
      }

      setIsLoading(false);
    }
  }, [searchParams, navigate, login, isAuthLoading]);

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
      }}
    >
      <Spin size="large" tip={isLoading ? 'Đang xử lý đăng nhập Google...' : 'Hoàn tất...'} />
    </div>
  );
};

export default LoginSuccess;
