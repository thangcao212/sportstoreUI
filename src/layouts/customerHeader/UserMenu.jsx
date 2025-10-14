import React from 'react';
import { Dropdown, Menu, Avatar, Space } from 'antd';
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
    <Dropdown overlay={menu} placement="bottomRight" arrow>
      <Space className="cursor-pointer">
        <Avatar
          src={user?.imageUrl}
          icon={!user?.imageUrl && <UserOutlined />}
          alt="avatar"
          size="small"
        />
        <span style={{ color: '#fff', fontWeight: 500 }}>
          {user?.username || 'Tài khoản'}
        </span>
      </Space>
    </Dropdown>
  );
};

export default UserMenu;
