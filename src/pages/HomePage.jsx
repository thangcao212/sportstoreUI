import React, { useEffect, useState } from "react";
import {
  Carousel,
  Card,
  Row,
  Col,
  Typography,
  Spin,
  message,
} from "antd";
import productService from "../api/productService";
import Slider from "react-slick"; // import thư viện react-slick
import { useNavigate } from 'react-router-dom';



const { Title, Text } = Typography;

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();


  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productService.getAllProducts();
      setProducts(res || []);
    } catch (error) {
      message.error("Không thể tải danh sách sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "0 24px", background: "#f0f2f5" }}>
      {/* Banner */}
      <Carousel autoplay style={{ marginBottom: 24 }}>
        <div>
          <div
            style={{
              height: 400,
              background: "url(https://img.pikbest.com/01/78/57/76kpIkbEsTgfX.jpg!f305cw) center/cover",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 32,
              fontWeight: "bold",
              textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
            }}
          >
            Khám phá giày thể thao mới nhất!
          </div>
        </div>
        <div>
          <div
            style={{
              height: 400,
              background: "url(https://images.unsplash.com/photo-1552673597-e3e3529a8940) center/cover",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 32,
              fontWeight: "bold",
              textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
            }}
          >
            Chạy bộ cùng đam mê!
          </div>
        </div>
        <div>
          <div
            style={{
              height: 400,
              background: "url(https://images.unsplash.com/photo-1599058917212-d750089bc07e) center/cover",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 32,
              fontWeight: "bold",
              textShadow: "2px 2px 4px rgba(0,0,0,0.5)",
            }}
          >
            Dụng cụ thể thao - Sẵn sàng mọi thử thách!
          </div>
        </div>
      </Carousel>

      {/* Danh sách sản phẩm */}
      <div style={{ marginBottom: 48 }}>
        <Title level={2}>Tất cả sản phẩm</Title>
        {loading ? (
          <Spin />
        ) : (
          <Row gutter={[16, 16]}>
            {products.map((product) => (
              <Col key={product.id} xs={24} sm={12} md={8} lg={6}>
              <Card
  hoverable
  onClick={() => navigate(`/products/${product.id}`)}
  cover={
    <img
      alt={product.name}
      src={product.images?.[0]?.imageUrl || "https://via.placeholder.com/300"}
      style={{ height: 200, objectFit: "cover" }}
    />
  }
>

                  <Card.Meta
                    title={product.name}
                    description={`${product.price?.toLocaleString()} đ`}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        )}
      </div>
      {/* Băng chuyền sản phẩm nổi bật */}
<div style={{ marginBottom: 48 }}>
  <Title level={2}>Gợi ý cho bạn</Title>
  {loading ? (
    <Spin />
  ) : (
    <Slider
       arrows={true}               // ✅ Hiện mũi tên trái/phải
  autoplay={true}             // ✅ Tự động chạy
  autoplaySpeed={3000}        // ✅ 3 giây/chuyển
  dots={false}
  infinite={true}
  speed={500}
  slidesToShow={4}            // ✅ 4 sản phẩm/lượt
  slidesToScroll={1}
  responsive={[
    { breakpoint: 1200, settings: { slidesToShow: 3 } },
    { breakpoint: 768, settings: { slidesToShow: 2 } },
    { breakpoint: 480, settings: { slidesToShow: 1 } },
  ]}
    >
      {products.map((product) => (
        <div key={product.id} style={{ padding: '0 8px' }}>
        <Card
  hoverable
  onClick={() => navigate(`/products/${product.id}`)}
  style={{
    transition: "transform 0.3s ease",
  }}
  bodyStyle={{ padding: 12 }}
  cover={
    <img
      alt={product.name}
      src={product.images?.[0]?.imageUrl || "https://via.placeholder.com/300"}
      style={{ height: 200, objectFit: "cover" }}
    />
  }
  onMouseEnter={(e) => {
    e.currentTarget.style.transform = "translateY(-5px) scale(1.03)";
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.transform = "translateY(0) scale(1)";
  }}
>

  <Card.Meta
    title={product.name}
    description={`${product.price?.toLocaleString()} đ`}
  />
          </Card>
        </div>
      ))}
    </Slider>
  )}
</div>


      {/* Footer */}
      <div
        style={{
          textAlign: "center",
          padding: "24px 0",
          background: "#001529",
          color: "#fff",
          borderRadius: 8,
        }}
      >
        <Text style={{ color: "#fff" }}>SportStore © 2025 - Cửa hàng dụng cụ thể thao uy tín</Text>
        <br />
        <Text style={{ color: "#fff" }}>Liên hệ: support@sportstore.com | Hotline: 0123 456 789</Text>
      </div>
    </div>
  );
};

export default HomePage;
