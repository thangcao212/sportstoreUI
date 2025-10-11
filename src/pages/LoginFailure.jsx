// src/pages/LoginFailure.jsx (Tạo file mới)
import React, { useEffect, useState } from 'react';
import { Spin, message, Button } from 'antd';
import { useSearchParams, useNavigate } from 'react-router-dom';

const LoginFailure = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const error = searchParams.get('error');
    console.log('[LoginFailure] Error from params:', error);

    if (error) {
      message.error(`Lỗi đăng nhập Google: ${error}`);
    } else {
      message.error('Lỗi xác thực Google không xác định.');
    }

    setIsLoading(false);
  }, [searchParams]);

  return (
    <div style={{
      display: 'flex', justifyContent: 'center',
      alignItems: 'center', minHeight: '100vh', flexDirection: 'column'
    }}>
      <Spin size="large" tip="Đang xử lý lỗi..." spinning={isLoading} />
      {!isLoading && (
        <>
          <p>Đăng nhập Google thất bại. Vui lòng thử lại.</p>
          <Button type="primary" onClick={() => navigate('/login', { replace: true })}>
            Quay lại đăng nhập
          </Button>
        </>
      )}
    </div>
  );
};

export default LoginFailure;