import React from 'react';
import { Dropdown, Menu, Button } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const UserMenu = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menu = (
    <Menu>
      <Menu.Item onClick={() => navigate('/profile')}>Thông tin tài khoản</Menu.Item>
      <Menu.Item onClick={() => navigate('/my-orders')}>Đơn hàng</Menu.Item>
      <Menu.Divider />
      <Menu.Item danger onClick={logout}>Đăng xuất</Menu.Item>
    </Menu>
  );

  return (
    <Dropdown overlay={menu} placement="bottomRight">
      <Button icon={<UserOutlined />} type="text" className="header-user">
        {user?.username || 'Tài khoản'}
      </Button>
    </Dropdown>
  );
};

export default UserMenu;
