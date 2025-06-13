import React from 'react';
import { Typography, Row, Col, Card, Space } from 'antd';

const { Title, Paragraph } = Typography;

const AboutPage = () => {
  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh' }}>
      {/* <CustomerHeader /> */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
        {/* Banner */}
        <div
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1517649763962-0c623066013b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            height: 300,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <Title
            level={1}
            style={{
              color: '#fff',
              textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
              margin: 0,
            }}
          >
            Hồng Phúc Sport
          </Title>
        </div>

        {/* Giới thiệu */}
        <Row gutter={[24, 24]}>
          <Col xs={24}>
            <Card
              bordered={false}
              style={{
                borderRadius: 8,
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              <Title level={2} style={{ color: '#1890ff' }}>
                Về chúng tôi
              </Title>
              <Paragraph style={{ fontSize: 16, lineHeight: 1.6 }}>
                Hồng Phúc Sport là cửa hàng chuyên cung cấp các sản phẩm thể thao chất lượng cao, từ quần áo, giày dép đến phụ kiện, phục vụ mọi nhu cầu của người yêu thể thao. Thành lập từ năm 2015, chúng tôi tự hào mang đến những sản phẩm chính hãng từ các thương hiệu nổi tiếng như Nike, Adidas, Puma, và nhiều thương hiệu khác.
              </Paragraph>
              <Paragraph style={{ fontSize: 16, lineHeight: 1.6 }}>
                Sứ mệnh của chúng tôi là khuyến khích lối sống năng động, lành mạnh thông qua các sản phẩm thể thao chất lượng và dịch vụ tận tâm. Hồng Phúc Sport cam kết mang lại trải nghiệm mua sắm tuyệt vời với giá cả hợp lý và dịch vụ hậu mãi chu đáo.
              </Paragraph>
            </Card>
          </Col>
        </Row>

        {/* Giá trị cốt lõi */}
        <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              style={{
                borderRadius: 8,
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              <Title level={4} style={{ color: '#1890ff' }}>
                Chất lượng
              </Title>
              <Paragraph>
                Sản phẩm chính hãng, đảm bảo chất lượng từ các thương hiệu uy tín.
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              style={{
                borderRadius: 8,
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              <Title level={4} style={{ color: '#1890ff' }}>
                Dịch vụ
              </Title>
              <Paragraph>
                Hỗ trợ khách hàng 24/7, đổi trả dễ dàng, giao hàng nhanh chóng.
              </Paragraph>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Card
              hoverable
              style={{
                borderRadius: 8,
                textAlign: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              <Title level={4} style={{ color: '#1890ff' }}>
                Cộng đồng
              </Title>
              <Paragraph>
                Kết nối những người yêu thể thao, lan tỏa tinh thần năng động.
              </Paragraph>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default AboutPage;