import React from "react";
import { Row, Col, Typography, Divider, Card, Avatar, Space, Button } from "antd";
import {
  TeamOutlined,
  TrophyOutlined,
  ThunderboltOutlined,
  HeartOutlined,
  CustomerServiceOutlined,
  GlobalOutlined,
  ClockCircleOutlined,
  RightOutlined,
} from "@ant-design/icons";

const { Title, Paragraph, Text } = Typography;

const AboutPage = () => {
  return (
    <>
      {/* ================== GLOBAL STYLES (đồng bộ với HomePage) ================== */}
      <style jsx global>{`
        .about-page {
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background: #f8f9fc;
        }
        .hero-about {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          padding: 160px 0 120px;
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .hero-about::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: url('https://res.cloudinary.com/dm1p5ocbz/image/upload/v1763435000/sport-pattern.webp') repeat;
          opacity: 0.1;
        }
        .hero-title {
          font-size: 68px !important;
          font-weight: 900 !important;
          margin-bottom: 24px !important;
        }
        .section-title {
          font-size: 48px !important;
          font-weight: 800 !important;
          text-align: center;
          background: linear-gradient(90deg, #1890ff, #ff4d4f);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 20px !important;
        }
        .value-card {
          border-radius: 20px;
          text-align: center;
          padding: 32px 24px;
          height: 100%;
          transition: all 0.4s ease;
          box-shadow: 0 8px 25px rgba(0,0,0,0.08);
        }
        .value-card:hover {
          transform: translateY(-15px);
          box-shadow: 0 25px 50px rgba(0,0,0,0.18);
        }
        .value-icon {
          font-size: 56px;
          margin-bottom: 24px;
          background: linear-gradient(135deg, #ff4d4f, #ffb800);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }
        .stats-number {
          font-size: 52px;
          font-weight: 900;
          color: #ff4d4f;
        }
        .team-avatar {
          width: 180px;
          height: 180px;
          border: 8px solid #fff;
          box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        .milestone-item {
          padding: 24px 0;
          border-left: 4px solid #ff4d4f;
          padding-left: 32px;
          position: relative;
        }
        .milestone-item::before {
          content: '';
          position: absolute;
          left: -10px;
          top: 30px;
          width: 16px;
          height: 16px;
          background: #ff4d4f;
          border-radius: 50%;
        }
      `}</style>

      <div className="about-page">
        {/* ================== HERO SECTION ================== */}
        <section className="hero-about">
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", position: "relative", zIndex: 2 }}>
            <Title level={1} className="hero-title">
              SPORTSHOP – NƠI ĐAM MÊ THỂ THAO BẮT ĐẦU
            </Title>
            <Paragraph style={{ fontSize: 22, maxWidth: 800, margin: "0 auto", opacity: 0.95 }}>
              Hơn cả một cửa hàng, chúng tôi là người bạn đồng hành cùng bạn trên mọi hành trình chinh phục đỉnh cao.
            </Paragraph>
            <Button type="primary" size="large" style={{ marginTop: 32, height: 56, padding: "0 40px", fontSize: 18 }}>
              Khám phá ngay <RightOutlined />
            </Button>
          </div>
        </section>

        {/* ================== GIÁ TRỊ CỐT LÕI ================== */}
        <section style={{ padding: "120px 0", background: "#fff" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px" }}>
            <Title level={2} className="section-title">
              Giá Trị Của Chúng Tôi
            </Title>
            <Paragraph style={{ textAlign: "center", fontSize: 18, maxWidth: 800, margin: "0 auto 60px" }}>
              Mỗi bước đi của SPORTSHOP đều dựa trên những nguyên tắc bất biến
            </Paragraph>

            <Row gutter={[32, 40]}>
              <Col xs={24} md={12} lg={8}>
                <Card className="value-card" hoverable>
                  <TrophyOutlined className="value-icon" />
                  <Title level={3}>Chất Lượng Hàng Đầu</Title>
                  <Paragraph>Chỉ nhập khẩu chính hãng từ Nike, Adidas, Puma, Under Armour...</Paragraph>
                </Card>
              </Col>
              <Col xs={24} md={12} lg={8}>
                <Card className="value-card" hoverable>
                  <ThunderboltOutlined className="value-icon" />
                  <Title level={3}>Giao Hàng Siêu Tốc</Title>
                  <Paragraph>Hỏa tốc 2H nội thành · Toàn quốc 1-3 ngày · Miễn phí từ 500k</Paragraph>
                </Card>
              </Col>
              <Col xs={24} md={12} lg={8}>
                <Card className="value-card" hoverable>
                  <HeartOutlined className="value-icon" />
                  <Title level={3}>Khách Hàng Là Trung Tâm</Title>
                  <Paragraph>Hỗ trợ 24/7 · Đổi trả dễ dàng trong 30 ngày</Paragraph>
                </Card>
              </Col>
            </Row>
          </div>
        </section>

        {/* ================== THỐNG KÊ ẤN TƯỢNG ================== */}
        <section style={{ padding: "100px 0", background: "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)", color: "#fff" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px" }}>
            <Row gutter={[48, 48]} align="middle">
              <Col xs={12} sm={6} style={{ textAlign: "center" }}>
                <div className="stats-number">50K+</div>
                <Text style={{ fontSize: 20, opacity: 0.9 }}>Khách hàng hài lòng</Text>
              </Col>
              <Col xs={12} sm={6} style={{ textAlign: "center" }}>
                <div className="stats-number">200+</div>
                <Text style={{ fontSize: 20, opacity: 0.9 }}>Thương hiệu quốc tế</Text>
              </Col>
              <Col xs={12} sm={6} style={{ textAlign: "center" }}>
                <div className="stats-number">1M+</div>
                <Text style={{ fontSize: 20, opacity: 0.9 }}>Sản phẩm đã bán</Text>
              </Col>
              <Col xs={12} sm={6} style={{ textAlign: "center" }}>
                <div className="stats-number">4.9★</div>
                <Text style={{ fontSize: 20, opacity: 0.9 }}>Đánh giá trung bình</Text>
              </Col>
            </Row>
          </div>
        </section>

        {/* ================== HÀNH TRÌNH PHÁT TRIỂN ================== */}
        <section style={{ padding: "120px 0", background: "#fff" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px" }}>
            <Title level={2} className="section-title">
              Hành Trình Của Chúng Tôi
            </Title>
            <Paragraph style={{ textAlign: "center", fontSize: 18, maxWidth: 800, margin: "0 auto 80px" }}>
              Từ một cửa hàng nhỏ đến hệ thống thể thao lớn nhất khu vực
            </Paragraph>

            <Row gutter={[60, 40]} align="middle">
              <Col xs={24} lg={12}>
                <div>
                  <div className="milestone-item">
                    <Title level={3}>2015 - Khởi nghiệp từ đam mê</Title>
                    <Paragraph>Mở cửa hàng đầu tiên tại TP.HCM với chỉ 20m²</Paragraph>
                  </div>
                  <div className="milestone-item">
                    <Title level={3}>2018 - Bước ngoặt online</Title>
                    <Paragraph>Ra mắt website SPORTSHOP.vn – tiên phong bán đồ thể thao online</Paragraph>
                  </div>
                  <div className="milestone-item">
                    <Title level={3}>2020 - Vượt qua đại dịch</Title>
                    <Paragraph>Giao hàng contactless · Hỗ trợ cộng đồng thể thao Việt Nam</Paragraph>
                  </div>
                  <div className="milestone-item">
                    <Title level={3}>2023 - Top 1 Việt Nam</Title>
                    <Paragraph>Trở thành nhà bán lẻ đồ thể thao trực tuyến lớn nhất Việt Nam</Paragraph>
                  </div>
                  <div className="milestone-item">
                    <Title level={3}>2025 - Hôm nay & Tương lai</Title>
                    <Paragraph>Mở rộng 50 showroom · Ra mắt dòng sản phẩm riêng · Hướng tới Đông Nam Á</Paragraph>
                  </div>
                </div>
              </Col>
              <Col xs={24} lg={12}>
                <img
                  src="https://res.cloudinary.com/dm1p5ocbz/image/upload/v1763436000/about-timeline.jpg"
                  alt="Hành trình SPORTSHOP"
                  style={{ width: "100%", borderRadius: 20, boxShadow: "0 20px 50px rgba(0,0,0,0.15)" }}
                />
              </Col>
            </Row>
          </div>
        </section>

        {/* ================== ĐỘI NGŨ ================== */}
        <section style={{ padding: "120px 0", background: "#f8f9fc" }}>
          <div style={{ maxWidth: 1400, margin: "0 auto", padding: "0 24px" }}>
            <Title level={2} className="section-title">
              Đội Ngũ Của Chúng Tôi
            </Title>
            <Paragraph style={{ textAlign: "center", fontSize: 18, maxWidth: 800, margin: "0 auto 60px" }}>
              Những con người đam mê thể thao, sống hết mình vì khách hàng
            </Paragraph>

            <Row gutter={[32, 48]} justify="center">
              <Col xs={12} sm={8} md={6}>
                <div style={{ textAlign: "center" }}>
                  <Avatar size={180} className="team-avatar" src="https://api.dicebear.com/7.x/avataaars/svg?seed=Founder" />
                  <Title level={4} style={{ margin: "20px 0 8px" }}>Nguyễn Văn A</Title>
                  <Text type="secondary">Founder & CEO</Text>
                </div>
              </Col>
              <Col xs={12} sm={8} md={6}>
                <div style={{ textAlign: "center" }}>
                  <Avatar size={180} className="team-avatar" src="https://api.dicebear.com/7.x/avataaars/svg?seed=COO&gender=female" />
                  <Title level={4} style={{ margin: "20px 0 8px" }}>Trần Thị B</Title>
                  <Text type="secondary">COO</Text>
                </div>
              </Col>
              <Col xs={12} sm={8} md={6}>
                <div style={{ textAlign: "center" }}>
                  <Avatar size={180} className="team-avatar" src="https://api.dicebear.com/7.x/avataaars/svg?seed=CMO" />
                  <Title level={4} style={{ margin: "20px 0 8px" }}>Lê Văn C</Title>
                  <Text type="secondary">CMO</Text>
                </div>
              </Col>
            </Row>
          </div>
        </section>

        {/* ================== LỜI KẾT ================== */}
        <section style={{ padding: "120px 0", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "#fff", textAlign: "center" }}>
          <div style={{ maxWidth: 900004, margin: "0 auto", padding: "0 24px" }}>
            <Title level={2} style={{ color: "#fff", fontSize: 52 }}>
              Cảm ơn bạn đã đồng hành cùng SPORTSHOP ❤️
            </Title>
            <Paragraph style={{ fontSize: 20, opacity: 0.95 }}>
              Chúng tôi không chỉ bán đồ thể thao – chúng tôi truyền cảm hứng để bạn sống khỏe hơn, mạnh mẽ hơn, và hạnh phúc hơn mỗi ngày.
            </Paragraph>
            <Space size="large" style={{ marginTop: 40 }}>
              <Button type="primary" size="large" ghost>Liên hệ ngay</Button>
              <Button size="large" ghost style={{ borderColor: "#fff", color: "#fff" }}>
                Mua sắm ngay <RightOutlined />
              </Button>
            </Space>
          </div>
        </section>
      </div>
    </>
  );
};

export default AboutPage;