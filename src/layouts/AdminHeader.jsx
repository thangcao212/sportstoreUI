import React from 'react';
import {
  Layout,
  Avatar,
  Typography,
  Dropdown,
  Menu,
  Space,
  Switch,
  Badge,
  Input,
} from 'antd';
import {
  UserOutlined,
  LogoutOutlined,
  BellOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext'; // ✅ dùng theme

const { Header } = Layout;
const { Search } = Input;

const AdminHeader = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { isDarkMode, setIsDarkMode } = useTheme(); // ✅ hook context

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menu = (
    <Menu>
      <Menu.Item key="profile" icon={<SettingOutlined />}>
        Cài đặt
      </Menu.Item>
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        Đăng xuất
      </Menu.Item>
    </Menu>
  );

  return (
    <Header
      style={{
        background: isDarkMode ? '#141414' : '#fff',
        color: isDarkMode ? '#fff' : '#000',
        padding: '0 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
      }}
    >
      {/* Tìm kiếm */}
      <Search
        placeholder="Tìm kiếm..."
        allowClear
        style={{ width: 300 }}
        onSearch={(value) => console.log('Tìm:', value)}
      />

      {/* Bên phải */}
      <Space size="large">
        {/* Chuyển chế độ */}
        <Switch
          checkedChildren="🌙"
          unCheckedChildren="☀️"
          checked={isDarkMode}
          onChange={checked => setIsDarkMode(checked)}
        />

        {/* Thông báo */}
        <Badge count={2}>
          <BellOutlined style={{ fontSize: 20 }} />
        </Badge>

        {/* Avatar user */}
        <Dropdown overlay={menu} placement="bottomRight">
          <Space>
            <Avatar icon={<UserOutlined />} />
            <Typography.Text style={{ color: isDarkMode ? '#fff' : '#000' }}>
              {user?.username || 'Admin'}
            </Typography.Text>
          </Space>
        </Dropdown>
      </Space>
    </Header>
  );
};

export default AdminHeader;
