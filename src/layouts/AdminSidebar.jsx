// src/layouts/AdminSidebar.jsx
import React from 'react';
import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  AppstoreOutlined,
  TagsOutlined,
  ShoppingCartOutlined,
  UserOutlined,TrademarkOutlined
} from '@ant-design/icons';
import { Link, useLocation } from 'react-router-dom';

const { Sider } = Layout;

const AdminSidebar = () => {
  const location = useLocation();

  return (
    <Sider collapsible style={{ background: '#001529' }}>
      <div
        style={{
          height: 64,
          margin: 16,
          color: '#fff',
          textAlign: 'center',
          fontSize: 20,
          fontWeight: 'bold',
        }}
      >
        Admin
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        defaultOpenKeys={['/admin']}
      >
        <Menu.Item key="/admin" icon={<DashboardOutlined />}>
          <Link to="/admin">Dashboard</Link>
        </Menu.Item>
        <Menu.Item key="/admin/products" icon={<AppstoreOutlined />}>
          <Link to="/admin/products">Sản phẩm</Link>
        </Menu.Item>
        <Menu.Item key="/admin/categories" icon={<TagsOutlined />}>
          <Link to="/admin/categories">Danh mục</Link>
        </Menu.Item>
         <Menu.Item key="/admin/brands" icon={<TrademarkOutlined />}>
          <Link to="/admin/brands">Thương hiệu</Link>
        </Menu.Item>
        <Menu.Item key="/admin/orders" icon={<ShoppingCartOutlined />}>
          <Link to="/admin/orders">Đơn hàng</Link>
        </Menu.Item>
        <Menu.Item key="/admin/users" icon={<UserOutlined />}>
          <Link to="/admin/users">Người dùng</Link>
        </Menu.Item>
        <Menu.Item key="/admin/coupons" icon={<TagsOutlined />}>
          <Link to="/admin/coupons">Mã giảm giá</Link>
        </Menu.Item>
        
      
      </Menu>
    </Sider>
  );
};

export default AdminSidebar;
