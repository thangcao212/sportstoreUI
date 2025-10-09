import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layout, Input, Typography, Menu, Row, Col, Button, Drawer } from 'antd';
import { SearchOutlined, MenuOutlined, HomeOutlined, ShopOutlined, InfoCircleOutlined, PhoneOutlined, UserOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import '../customerHeader/CustomerHeader.css';
import UserMenu from './UserMenu';
import CartIcon from './CartIcon';
import productService from '../../api/productService'; // Giữ nguyên nếu cần

const { Header } = Layout;
const { Title } = Typography;

const CustomerHeader = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');
  const [drawerVisible, setDrawerVisible] = useState(false);

  const handleSearch = (value) => {
    setSearchValue(value);
    navigate(`/products${value ? `?search=${value}` : ''}`);
  };

  const handleMenuClick = (e) => {
    navigate(e.key);
    setDrawerVisible(false); // Đóng drawer trên mobile
  };

  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: 'Trang Chủ' },
    { key: '/products', icon: <ShopOutlined />, label: 'Sản Phẩm' },
    { key: '/about', icon: <InfoCircleOutlined />, label: 'Giới Thiệu' },
    { key: '/contact', icon: <PhoneOutlined />, label: 'Liên Hệ' },
  ];

  return (
    <>
      <Header className="customer-header">
        <Row align="middle" justify="space-between" gutter={[16, 0]}>
          {/* Left: Logo + Title + Search */}
          <Col xs={24} sm={12} md={8}>
            <div className="header-left">
              <Link to="/" className="logo-container">
                <img 
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT00OgISSETWnUn8tv8ylD2_Uz0jKGgR31VrQ&s" 
                  alt="logo" 
                  className="header-logo" 
                />
                <Title level={4} className="header-title">Hồng Phúc Sport</Title>
              </Link>
              <div className="search-container">
                <Input
                  className="header-search"
                  placeholder="Tìm kiếm sản phẩm..."
                  prefix={<SearchOutlined />}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  onPressEnter={() => handleSearch(searchValue)}
                  allowClear
                  suffix={
                    <Button 
                      type="primary" 
                      size="small" 
                      icon={<SearchOutlined />} 
                      onClick={() => handleSearch(searchValue)}
                      className="search-btn"
                    />
                  }
                />
              </div>
            </div>
          </Col>

          {/* Center: Menu (Desktop) */}
          <Col xs={0} sm={0} md={8} className="menu-col">
            <Menu 
              mode="horizontal" 
              className="header-menu"
              items={menuItems}
              onClick={handleMenuClick}
              selectedKeys={[window.location.pathname]}
            />
          </Col>

          {/* Right: User + Cart + Mobile Menu Toggle */}
          <Col xs={24} sm={12} md={8} className="header-right-col">
            <div className="header-right">
              <UserMenu />
              <CartIcon />
              <Button 
                type="text" 
                icon={<MenuOutlined />} 
                onClick={() => setDrawerVisible(true)}
                className="mobile-menu-btn"
                style={{ display: 'none' }} // Ẩn trên desktop
              />
            </div>
          </Col>
        </Row>
      </Header>

      {/* Mobile Drawer Menu */}
      <Drawer 
        title="Menu" 
        placement="right" 
        onClose={() => setDrawerVisible(false)} 
        visible={drawerVisible}
        className="mobile-drawer"
      >
        <Menu 
          mode="inline" 
          items={menuItems} 
          onClick={handleMenuClick}
          selectedKeys={[window.location.pathname]}
        />
      </Drawer>
    </>
  );
};

export default CustomerHeader;