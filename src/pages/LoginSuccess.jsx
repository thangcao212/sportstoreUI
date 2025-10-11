// src/pages/LoginSuccess.jsx (Tạo file mới)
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

      console.log('[LoginSuccess] Parsed params:', { token: token ? 'present' : 'missing', role });

      if (token && role) {
        // Tạo userData giả định (backend không gửi full user, chỉ email/role – có thể fetch thêm nếu cần)
        const userData = { email: 'from_google', role };  // Hoặc parse từ token nếu cần

        // Gọi login từ AuthContext (truyền navigate để handle redirect)
        login(token, userData, role, navigate);
        message.success('Đăng nhập Google thành công!');
      } else {
        console.error('[LoginSuccess] Missing token or role in query params');
        message.error('Lỗi xác thực Google. Vui lòng thử lại.');
        navigate('/login', { replace: true });
      }

      setIsLoading(false);
    }
  }, [searchParams, navigate, login, isAuthLoading]);

  return (
    <div style={{
      display: 'flex', justifyContent: 'center',
      alignItems: 'center', minHeight: '100vh'
    }}>
      <Spin size="large" tip={isLoading ? "Đang xử lý đăng nhập Google..." : "Hoàn tất..."} />
    </div>
  );
};

export default LoginSuccess;