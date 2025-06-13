// src/layouts/AdminLayout.jsx
import React from 'react';
import { Layout } from 'antd';
import AdminSidebar from './AdminSidebar';
import { Outlet } from 'react-router-dom';
import AdminHeader from './AdminHeader';

const { Content } = Layout;

const AdminLayout = () => {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <AdminSidebar />
      <Layout>
         <AdminHeader/>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff' }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
