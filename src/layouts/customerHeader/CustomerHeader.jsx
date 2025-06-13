import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input, Typography, Menu, Row, Col } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import '../customerHeader/CustomerHeader.css';
import UserMenu from './UserMenu';
import CartIcon from './CartIcon';
import productService from '../../api/productService'; // Thêm productService để gọi API

const { Title } = Typography;

const CustomerHeader = () => {
  const navigate = useNavigate();

  const handleSearch = (value) => {
    // Điều hướng đến trang sản phẩm với query param search
    navigate(`/products${value ? `?search=${value}` : ''}`);
  };

  return (
    <div className="customer-header">
      <Row align="middle" justify="space-between" gutter={[16, 0]}>
        <Col>
          <div className="header-left">
            <img 
              src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT00OgISSETWnUn8tv8ylD2_Uz0jKGgR31VrQ&s" 
              alt="logo" 
              className="header-logo" 
            />
            <Title level={4} style={{ margin: 0, color: '#fff', display: 'inline-block', verticalAlign: 'middle' }}>
              Hồng Phúc Sport
            </Title>
            <Input
              className="header-search"
              placeholder="Tìm kiếm sản phẩm..."
              prefix={<SearchOutlined />}
              onPressEnter={(e) => handleSearch(e.target.value)}
              onChange={(e) => e.target.value === '' && handleSearch('')} // Xóa tìm kiếm khi input rỗng
              allowClear
            />
          </div>
        </Col>
        <Col>
          <Menu mode="horizontal" style={{ background: 'transparent', border: 'none', color: '#fff' }}>
            <Menu.Item key="home" style={{ color: '#fff' }}>
              <Link to="/" style={{ color: '#fff' }}>Trang Chủ</Link>
            </Menu.Item>
            <Menu.Item key="products" style={{ color: '#fff' }}>
              <Link to="/products" style={{ color: '#fff' }}>Sản Phẩm</Link>
            </Menu.Item>
            <Menu.Item key="about" style={{ color: '#fff' }}>
              <Link to="/about" style={{ color: '#fff' }}>Giới Thiệu</Link>
            </Menu.Item>
            <Menu.Item key="contact" style={{ color: '#fff' }}>
              <Link to="/contact" style={{ color: '#fff' }}>Liên Hệ</Link>
            </Menu.Item>
          </Menu>
        </Col>
        <Col>
          <div className="header-right">
            <UserMenu />
            <CartIcon />
          </div>
        </Col>
      </Row>
    </div>
  );
};

export default CustomerHeader;