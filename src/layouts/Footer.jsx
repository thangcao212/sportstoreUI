import React from 'react';
import { Row, Col, Typography, Divider, Space, Button } from 'antd';
import { 
  FacebookOutlined, 
  TwitterOutlined, 
  InstagramOutlined, 
  YoutubeOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined
} from '@ant-design/icons';

const { Title, Text, Link } = Typography;

const Footer = () => {
  return (
    <footer style={{ 
      backgroundColor: '#1a1a1a', 
      color: '#fff', 
      padding: '40px 0 20px', 
      marginTop: '60px',
      borderTop: '4px solid #E0CDB6'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 16px' }}>
        <Row gutter={[32, 32]}>
          {/* Company Info */}
          <Col xs={24} md={8} lg={6}>
            <Space direction="vertical" size={16} style={{ width: '100%' }}>
              <Title level={4} style={{ color: '#fff', margin: 0, fontWeight: 700 }}>
                SportStore
              </Title>
              <Text style={{ color: '#ccc', lineHeight: 1.6 }}>
                Cửa hàng thể thao hàng đầu Việt Nam, mang đến cho bạn những sản phẩm chất lượng cao với giá cả cạnh tranh.
              </Text>
              <Space size={12}>
                <Button 
                  type="text" 
                  icon={<FacebookOutlined style={{ color: '#3b5999', fontSize: '20px' }} />} 
                  size="large" 
                  style={{ padding: 0 }}
                />
                <Button 
                  type="text" 
                  icon={<InstagramOutlined style={{ color: '#e4405f', fontSize: '20px' }} />} 
                  size="large" 
                  style={{ padding: 0 }}
                />
                <Button 
                  type="text" 
                  icon={<TwitterOutlined style={{ color: '#1da1f2', fontSize: '20px' }} />} 
                  size="large" 
                  style={{ padding: 0 }}
                />
                <Button 
                  type="text" 
                  icon={<YoutubeOutlined style={{ color: '#ff0000', fontSize: '20px' }} />} 
                  size="large" 
                  style={{ padding: 0 }}
                />
              </Space>
            </Space>
          </Col>

          {/* Quick Links */}
          <Col xs={24} md={8} lg={6}>
            <Title level={5} style={{ color: '#fff', marginBottom: '16px', fontWeight: 600 }}>
              Liên kết nhanh
            </Title>
            <Space direction="vertical" size={8} style={{ width: '100%' }}>
              <Link href="/products" style={{ color: '#ccc' }}>Sản phẩm</Link>
              <Link href="/about" style={{ color: '#ccc' }}>Về chúng tôi</Link>
              <Link href="/blog" style={{ color: '#ccc' }}>Blog</Link>
              <Link href="/contact" style={{ color: '#ccc' }}>Liên hệ</Link>
            </Space>
          </Col>

          {/* Services */}
          <Col xs={24} md={8} lg={6}>
            <Title level={5} style={{ color: '#fff', marginBottom: '16px', fontWeight: 600 }}>
              Dịch vụ
            </Title>
            <Space direction="vertical" size={8} style={{ width: '100%' }}>
              <Link href="/shipping" style={{ color: '#ccc' }}>Vận chuyển</Link>
              <Link href="/payment" style={{ color: '#ccc' }}>Thanh toán</Link>
              <Link href="/warranty" style={{ color: '#ccc' }}>Bảo hành</Link>
              <Link href="/faq" style={{ color: '#ccc' }}>Hỏi đáp</Link>
            </Space>
          </Col>

          {/* Contact */}
          <Col xs={24} md={8} lg={6}>
            <Title level={5} style={{ color: '#fff', marginBottom: '16px', fontWeight: 600 }}>
              Liên hệ
            </Title>
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <Space>
                <EnvironmentOutlined style={{ color: '#E0CDB6' }} />
                <Text style={{ color: '#ccc' }}>123 Đường ABC, Quận 1, TP.HCM</Text>
              </Space>
              <Space>
                <PhoneOutlined style={{ color: '#E0CDB6' }} />
                <Text style={{ color: '#ccc' }}>+84 123 456 789</Text>
              </Space>
              <Space>
                <MailOutlined style={{ color: '#E0CDB6' }} />
                <Link href="mailto:support@sportstore.vn" style={{ color: '#ccc' }}>support@sportstore.vn</Link>
              </Space>
            </Space>
          </Col>
        </Row>

        <Divider style={{ backgroundColor: '#333', margin: '40px 0 20px' }} />

        <Row justify="space-between" align="middle">
          <Col>
            <Text style={{ color: '#ccc' }}>
              Copyright © {new Date().getFullYear()} SportStore. All rights reserved.
            </Text>
          </Col>
          <Col>
            <Space size={16}>
              <Link href="/privacy" style={{ color: '#ccc' }}>Chính sách bảo mật</Link>
              <Link href="/terms" style={{ color: '#ccc' }}>Điều khoản dịch vụ</Link>
            </Space>
          </Col>
        </Row>
      </div>
    </footer>
  );
};

export default Footer;