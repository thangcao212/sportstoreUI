// src/App.jsx
import React from 'react';
import AppRoutes from './routes';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext'; // ✅ Thêm dòng này
import { BrowserRouter } from 'react-router-dom';
import { App as AntdApp } from 'antd';
import { useEffect } from 'react';
import { notification } from 'antd';
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import './App.css';

function App() {

     useEffect(() => {
    notification.success({
      message: 'Test Notification',
      description: 'Nếu bạn thấy cái này thì notification hoạt động!',
    });
  }, []);
  return (
    
      <ThemeProvider> {/* ✅ Bọc toàn bộ app để hỗ trợ theme */}
        <AuthProvider>
          <AntdApp>
            <AppRoutes />
          </AntdApp>
        </AuthProvider>
      </ThemeProvider>
    
  );
}

export default App;
