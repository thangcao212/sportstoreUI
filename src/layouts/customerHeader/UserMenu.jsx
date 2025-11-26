// src/layouts/customerHeader/UserMenu.jsx (Cập nhật import và sử dụng)
import React, { useState } from 'react';
import { Dropdown, Menu, Avatar, Space } from 'antd';
import { UserOutlined, MessageOutlined, HeartOutlined } from '@ant-design/icons'; // 👈 FIX: Import MessageOutlined từ @ant-design/icons, không từ antd
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth'; // 👈 FIX: Đường dẫn từ src/layouts/... đến src/hooks/ – tùy cấu trúc, điều chỉnh nếu cần (e.g., '../../../hooks/useAuth')
import ChatSupportDrawer from '../../pages/ChatSupportDrawer';// 👈 FIX: Import từ src/components/ (tạo folder nếu chưa)

const UserMenu = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [chatVisible, setChatVisible] = useState(false);

  const menu = (
    <Menu>
      <Menu.Item onClick={() => navigate('/profile')}>Thông tin tài khoản</Menu.Item>
      {/* <Menu.Item onClick={() => navigate('/my-orders')}>Đơn hàng</Menu.Item> */}
      <Menu.Item icon={<MessageOutlined />} onClick={() => setChatVisible(true)}>
        Chat hỗ trợ
      </Menu.Item>
      <Menu.Item 
        key="wishlist" 
        icon={<HeartOutlined style={{ color: '#eb2f96' }} />} 
        onClick={() => navigate('/wishlist')}
      >
        Danh sách yêu thích
      </Menu.Item>
      <Menu.Divider />
      <Menu.Item danger onClick={logout}>Đăng xuất</Menu.Item>
    </Menu>
  );

  return (
    <>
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
      <ChatSupportDrawer visible={chatVisible} onClose={() => setChatVisible(false)} />
    </>
  );
};

export default UserMenu;