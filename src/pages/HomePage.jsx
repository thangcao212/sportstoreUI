import React, { useEffect, useState, memo } from "react";
import {
  Carousel,
  Card,
  Row,
  Col,
  Typography,
  Spin,
  message,
  Button,
  Badge,
  Empty,
  Image,
  Modal,
  Space,
  Form,
  Input,
} from "antd";
import {
  EyeOutlined,
  HeartOutlined,
  ShoppingCartOutlined,
  FireFilled,
  RightOutlined,
  MailOutlined,
  LeftOutlined,
} from "@ant-design/icons";
import Slider from "react-slick";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import productService from "../api/productService";
import categoryService from "../api/categoryService";

const { Title, Text, Paragraph } = Typography;

const categoryIcons = {
  "bóng đá": "⚽",
  "bóng rổ": "🏀",
  "bóng bàn": "🏓",
  "cầu lông": "🏸",
  "quần vợt": "🎾",
  "giày": "👟",
  "phụ kiện": "🎒",
};

// Hardcode featured categories for cooler look
const featuredCategories = [
  { key: 1, name: "Bóng Đá", desc: "Khám phá ngay", icon: "⚽" },
  { key: 2, name: "Bóng Rổ", desc: "Khám phá ngay", icon: "🏀" },
  { key: 3, name: "Bóng Bàn", desc: "Khám phá ngay", icon: "🏓" },
  { key: 4, name: "Cầu Lông", desc: "Khám phá ngay", icon: "🏸" },
  { key: 5, name: "Quần Vợt", desc: "Khám phá ngay", icon: "🎾" },
];

// Memoized ProductCard để optimize - Nâng cấp với animation mượt hơn
const ProductCard = memo(({ product, onQuickView, navigate }) => (
  <motion.div
    whileHover={{ y: -12, scale: 1.03, rotate: 0.5 }}
    whileTap={{ scale: 0.98 }}
    transition={{ type: "spring", stiffness: 400, damping: 17 }}
    className="product-card"
  >
    <Card
      hoverable
      onClick={() => navigate(`/products/${product.id}`)}
      cover={
        <div className="product-image-wrapper">
          <motion.img
            src={product.images?.[0]?.imageUrl || "https://via.placeholder.com/300x200?text=No+Image"}
            alt={product.name}
            loading="lazy"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            style={{
              height: 220,
              objectFit: "cover",
              borderRadius: "12px 12px 0 0",
              width: "100%",
              transition: "filter 0.3s ease",
            }}
            whileHover={{ filter: "brightness(1.1) saturate(1.2)" }}
          />
          <Badge
            count={<FireFilled style={{ color: "#fff", fontSize: "16px" }} />}
            className="hot-badge"
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              background: "linear-gradient(45deg, #ff6b6b, #ee5a52)",
              borderRadius: "50%",
              boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
              transform: "scale(1)",
              transition: "transform 0.3s ease",
            }}
          />
          <motion.div 
            className="quick-actions"
            initial={{ opacity: 0, y: 10 }}
            whileHover={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.Button
              type="link"
              icon={<EyeOutlined />}
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onQuickView(product);
              }}
              whileHover={{ scale: 1.1 }}
              style={{ 
                background: "rgba(255,255,255,0.95)", 
                borderRadius: "50%", 
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                marginRight: 8 
              }}
            />
            <motion.Button
              type="link"
              icon={<HeartOutlined />}
              size="small"
              whileHover={{ scale: 1.1 }}
              style={{ 
                background: "rgba(255,255,255,0.95)", 
                borderRadius: "50%", 
                boxShadow: "0 4px 12px rgba(0,0,0,0.15)" 
              }}
            />
          </motion.div>
        </div>
      }
      style={{
        borderRadius: "12px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        border: "none",
        background: "linear-gradient(145deg, #ffffff, #f8f9fa)",
        overflow: "hidden",
        transition: "box-shadow 0.3s ease",
      }}
      bodyStyle={{ padding: "16px", background: "linear-gradient(145deg, #ffffff, #f8f9fa)" }}
    >
      <Card.Meta
        title={
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Space direction="vertical" style={{ width: "100%" }}>
              <Text strong style={{ fontSize: "14px", margin: 0, lineHeight: 1.3 }}>
                {product.name}
              </Text>
              <Text style={{ color: "#d32f2f", fontSize: "18px", fontWeight: "bold" }}>
                {product.price?.toLocaleString()} đ
              </Text>
            </Space>
          </motion.div>
        }
        description={
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            {/* 👈 REMOVED: Rate component */}
          </motion.div>
        }
      />
    </Card>
  </motion.div>
));

ProductCard.displayName = "ProductCard";

const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [featured, setFeatured] = useState([]); // 👈 Renamed from 'featured' to 'topSelling' for clarity, but keep name for UI
  const [loading, setLoading] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [email, setEmail] = useState("");
  const [form] = Form.useForm();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
    fetchTopSellingProducts(); // 👈 NEW: Separate fetch for top-selling
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productService.getAllProducts();
      const data = res.data || res || [];
      setProducts(data);
    } catch (err) {
      message.error("Không thể tải sản phẩm");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // 👈 NEW: Fetch top-selling products from the past month (limit 8 for slider)
  const fetchTopSellingProducts = async () => {
    try {
      // Assuming productService has a new method: getTopSellingProducts(limit, pastMonth=true)
      // If not, implement in productService: async getTopSellingProducts(limit = 8, pastMonth = true) { return api.get('/api/products/top-selling', { params: { limit, pastMonth } }); }
      const res = await productService.getTopSellingProducts(8, true); // Fetch 8 best-sellers from past month
      const data = res.data || res || [];
      setFeatured(data); // Use top-selling as "Gợi Ý Cho Bạn"
    } catch (err) {
      console.error("Không thể tải sản phẩm bán chạy:", err);
      // Fallback: Use first 8 from all products
      setFeatured(products.slice(0, 8));
    }
  };

  // Slider settings chung - Nâng cấp cho mượt mà hơn, chỉ 5 dots
  const sliderSettings = {
    arrows: true,
    autoplay: true,
    autoplaySpeed: 4000,
    pauseOnHover: true,
    dots: true,
    infinite: true,
    speed: 800,
    slidesToShow: 5, // Default 5 products per view for cooler look
    slidesToScroll: 1,
    easing: "ease-in-out",
    adaptiveHeight: true,
    prevArrow: (
      <motion.div
        className="slick-prev"
        whileHover={{ scale: 1.1, background: "rgba(0,0,0,0.7)" }}
        whileTap={{ scale: 0.95 }}
        style={{ 
          background: "rgba(0,0,0,0.5)", 
          borderRadius: "50%", 
          width: 48, 
          height: 48, 
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
          cursor: "pointer"
        }}
      >
        <LeftOutlined style={{ color: "white", fontSize: 18 }} />
      </motion.div>
    ),
    nextArrow: (
      <motion.div
        className="slick-next"
        whileHover={{ scale: 1.1, background: "rgba(0,0,0,0.7)" }}
        whileTap={{ scale: 0.95 }}
        style={{ 
          background: "rgba(0,0,0,0.5)", 
          borderRadius: "50%", 
          width: 48, 
          height: 48, 
          zIndex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
          cursor: "pointer"
        }}
      >
        <RightOutlined style={{ color: "white", fontSize: 18 }} />
      </motion.div>
    ),
    responsive: [
      { breakpoint: 1400, settings: { slidesToShow: 5 } },
      { breakpoint: 1200, settings: { slidesToShow: 4 } },
      { breakpoint: 992, settings: { slidesToShow: 3, arrows: false } },
      { breakpoint: 768, settings: { slidesToShow: 2, arrows: false, dots: true } },
      { breakpoint: 576, settings: { slidesToShow: 1, arrows: false, dots: true } },
    ],
  };

  const onNewsletterFinish = (values) => {
    if (!values.email || !/\S+@\S+\.\S+/.test(values.email)) {
      message.error("Email không hợp lệ!");
      return;
    }
    message.success("Đăng ký thành công! Chúng tôi sẽ gửi ưu đãi sớm.");
    setEmail("");
    form.resetFields();
  };

  if (loading && products.length === 0)
    return (
      <div className="flex-center" style={{ height: "60vh" }}>
        <Spin size="large" tip="Đang tải..." />
      </div>
    );

  return (
    <div className="homepage" style={{ background: "linear-gradient(to bottom, #f0f8ff, #ffffff)", minHeight: "100vh" }}>
      {/* 🌟 Carousel - Nâng cấp với images cooler */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <Carousel autoplay style={{ height: "40vh" }}>
          {[
            {
              img: "https://images.unsplash.com/photo-1558618047-3c8c76ca7e97?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
              title: "Bùng nổ cùng thể thao!",
              sub: "Khám phá bộ sưu tập mới nhất mùa hè 2025",
            },
            {
              img: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
              title: "Giày & Trang phục thể thao",
              sub: "Tăng tốc cùng phong cách của bạn",
            },
            {
              img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
              title: "Năng lượng trong từng chuyển động",
              sub: "Ưu đãi lên đến 30% cho khách hàng mới",
            },
          ].map((slide, i) => (
            <div key={i}>
              <div
                style={{
                  height: "40vh",
                  backgroundImage: `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${slide.img})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                  position: "relative",
                  borderRadius: "0 0 16px 16px",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    textAlign: "center",
                    padding: "0 20px",
                  }}
                >
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.2 }}
                  >
                    <Title level={2} style={{ color: "white", textShadow: "0 2px 4px rgba(0,0,0,0.5)" }}>
                      {slide.title}
                    </Title>
                    <Paragraph style={{ color: "#f0f0f0", fontSize: "16px" }}>{slide.sub}</Paragraph>
                    <Button
                      type="primary"
                      size="large"
                      onClick={() => navigate("/products")}
                      style={{ background: "linear-gradient(45deg, #1677ff, #40a9ff)", border: "none" }}
                    >
                      Khám phá ngay <RightOutlined />
                    </Button>
                  </motion.div>
                </div>
              </div>
            </div>
          ))}
        </Carousel>
      </motion.section>

      {/* 🏷️ Categories - Chỉ 5 categories nổi bật, cooler design */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        style={{ padding: "60px 40px" }}
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1,
            },
          },
        }}
      >
        <Title level={2} style={{ textAlign: "center", marginBottom: 40, color: "#1677ff" }}>
          Danh Mục Nổi Bật
        </Title>
        <Row gutter={[24, 24]} justify="center">
          {featuredCategories.map((cat, i) => (
            <Col key={cat.key} xs={12} sm={8} md={6} lg={4}>
              <motion.div
                variants={{
                  hidden: { y: 20, opacity: 0 },
                  visible: { y: 0, opacity: 1 },
                }}
                whileHover={{ y: -10, scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400 }}
              >
                <Card
                  hoverable
                  style={{
                    textAlign: "center",
                    borderRadius: "20px",
                    border: "1px solid #e6f7ff",
                    background: "linear-gradient(145deg, #ffffff, #f0f8ff)",
                    boxShadow: "0 12px 32px rgba(0,0,0,0.1)",
                    transition: "all 0.3s ease",
                  }}
                  onClick={() => navigate(`/products?category=${cat.key}`)}
                  bodyStyle={{ padding: "24px 16px" }}
                >
                  <div style={{ fontSize: "4rem", marginBottom: 16, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.1))" }}>
                    {cat.icon}
                  </div>
                  <Title level={4} style={{ margin: "0 0 8px", color: "#1677ff" }}>{cat.name}</Title>
                  <Paragraph type="secondary" style={{ marginBottom: 0, fontSize: "14px" }}>
                    {cat.desc}
                  </Paragraph>
                </Card>
              </motion.div>
            </Col>
          ))}
        </Row>
      </motion.section>

      {/* 🔥 Featured Products - Slider Gợi Ý, cooler - Now using top-selling */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        style={{ padding: "60px 40px", background: "linear-gradient(to bottom, #fafafa, #f5f5f5)" }}
      >
        <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
          <Title level={2} style={{ color: "#d32f2f" }}>Gợi Ý Cho Bạn</Title>
          <Button type="link" onClick={() => navigate("/products")} style={{ color: "#1677ff" }}>
            Xem tất cả <RightOutlined />
          </Button>
        </Row>
        <AnimatePresence>
          {featured.length > 0 ? (
            <Slider {...sliderSettings}>
              {featured.map((p, idx) => (
                <motion.div 
                  key={p.id} 
                  style={{ padding: "0 12px" }}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <ProductCard product={p} onQuickView={setQuickView} navigate={navigate} />
                </motion.div>
              ))}
            </Slider>
          ) : (
            <Empty description="Chưa có gợi ý" />
          )}
        </AnimatePresence>

        {/* 📦 All Products - Bỏ title, thành 1 đường scroll liên tục, slidesToShow:5 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          style={{ marginTop: "60px" }}
        >
          {products.length > 0 ? (
            <Slider {...{ ...sliderSettings, autoplaySpeed: 3000, speed: 1200, infinite: true, slidesToShow: 5 }}>
              {products.map((product, idx) => (
                <motion.div 
                  key={product.id} 
                  style={{ padding: "0 12px" }}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -50 }}
                  transition={{ duration: 0.6, delay: idx * 0.05 }}
                >
                  <ProductCard product={product} onQuickView={setQuickView} navigate={navigate} />
                </motion.div>
              ))}
            </Slider>
          ) : !loading ? (
            <Empty description="Chưa có sản phẩm" />
          ) : (
            <motion.div 
              className="flex-center" 
              style={{ height: "300px" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              <Spin size="large" tip="Đang tải sản phẩm..." />
            </motion.div>
          )}
        </motion.div>
      </motion.section>

      {/* 📨 Newsletter - Cooler gradient */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        style={{
          padding: "60px 40px",
          textAlign: "center",
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
        }}
      >
        <Title level={3} style={{ color: "white", marginBottom: 16 }}>
          Nhận Tin Khuyến Mãi
        </Title>
        <Paragraph style={{ color: "#f0f0f0", marginBottom: 24 }}>
          Đăng ký để không bỏ lỡ những ưu đãi độc quyền và sản phẩm mới nhất.
        </Paragraph>
        <Form
          form={form}
          layout="inline"
          onFinish={onNewsletterFinish}
          style={{ justifyContent: "center", maxWidth: "500px", margin: "0 auto" }}
        >
          <Form.Item name="email" rules={[{ type: "email", message: "Email không hợp lệ!" }]}>
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              prefix={<MailOutlined style={{ color: "#fff" }} />}
              placeholder="Nhập email của bạn"
              style={{ width: 300, background: "rgba(255,255,255,0.1)", borderColor: "rgba(255,255,255,0.3)", color: "white" }}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" style={{ background: "rgba(255,255,255,0.2)", borderColor: "rgba(255,255,255,0.3)", color: "white" }}>
            Gửi <RightOutlined />
          </Button>
        </Form>
      </motion.section>

      {/* 👀 Quick View Modal - Giữ nguyên, removed rating */}
      <Modal
        title={
          <Space>
            <Text strong style={{ fontSize: "18px" }}>{quickView?.name}</Text>
            {/* 👈 REMOVED: Rate component */}
          </Space>
        }
        open={!!quickView}
        onCancel={() => setQuickView(null)}
        footer={[
          <Button key="close" onClick={() => setQuickView(null)}>
            Đóng
          </Button>,
          <Button
            key="buy"
            type="primary"
            onClick={() => navigate(`/products/${quickView?.id}`)}
            style={{ background: "#d32f2f" }}
          >
            Mua Ngay <ShoppingCartOutlined />
          </Button>,
        ]}
        width={700}
        style={{ top: 20 }}
      >
        <AnimatePresence>
          {quickView && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Row gutter={24}>
                <Col span={12}>
                  <Image
                    src={quickView.images?.[0]?.imageUrl || "https://via.placeholder.com/300"}
                    alt={quickView.name}
                    preview={false}
                    style={{ borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                  />
                </Col>
                <Col span={12}>
                  <Text strong style={{ fontSize: "24px", color: "#d32f2f", display: "block", marginBottom: 8 }}>
                    {quickView.price?.toLocaleString()} đ
                  </Text>
                  <Paragraph style={{ color: "#666", lineHeight: 1.6 }}>
                    {quickView.description || "Mô tả đang được cập nhật..."}
                  </Paragraph>
                  <Space style={{ marginTop: 16 }}>
                    <Button icon={<HeartOutlined />} size="small">Yêu thích</Button>
                    <Button icon={<ShoppingCartOutlined />} size="small" type="primary">Thêm giỏ</Button>
                  </Space>
                </Col>
              </Row>
            </motion.div>
          )}
        </AnimatePresence>
      </Modal>

      <style jsx>{`
        .flex-center { 
          display: flex; 
          justify-content: center; 
          align-items: center; 
          width: 100%; 
        }
        .product-image-wrapper { 
          position: relative; 
          overflow: hidden; 
          height: 220px;
        }
        .quick-actions { 
          position: absolute; 
          top: 12px; 
          left: 12px; 
          display: flex; 
          z-index: 2; 
        }
        .hot-badge .ant-badge-count { 
          background: transparent !important; 
          box-shadow: none;
        }
        .slick-prev, .slick-next { 
          position: absolute; 
          top: 50%; 
          transform: translateY(-50%); 
          z-index: 10; 
        }
        .slick-prev { left: -25px; }
        .slick-next { right: -25px; }
        .slick-dots {
          bottom: -40px;
        }
        .slick-dots li button:before {
          font-size: 12px;
          color: #d9d9d9;
          opacity: 1;
        }
        .slick-dots li.slick-active button:before {
          color: #1677ff;
        }
        .slick-dots li {
          margin: 0 2px; /* Giảm spacing cho dots compact hơn */
        }
        .slick-dots li button {
          width: 12px;
          height: 12px;
        }
        /* 👈 UPDATED: Dynamic dot limiting based on slidesToShow via media queries */
        /* For 5 slides (default/large screens): Show only first 5 dots */
        @media (min-width: 1400px) {
          .slick-dots li:nth-child(n+6) { display: none; }
        }
        /* For 4 slides */
        @media (min-width: 1200px) and (max-width: 1399px) {
          .slick-dots li:nth-child(n+5) { display: none; }
        }
        /* For 3 slides */
        @media (min-width: 992px) and (max-width: 1199px) {
          .slick-dots li:nth-child(n+4) { display: none; }
        }
        /* For 2 slides */
        @media (min-width: 768px) and (max-width: 991px) {
          .slick-dots li:nth-child(n+3) { display: none; }
        }
        /* For 1 slide */
        @media (max-width: 767px) {
          .slick-dots li:nth-child(n+2) { display: none; }
        }
        @media (max-width: 768px) { 
          .slick-prev, .slick-next { display: none !important; }
          .slick-dots { bottom: -30px; }
        }
        /* Smooth scroll cho toàn page */
        .homepage {
          scroll-behavior: smooth;
        }
        .homepage {
          background: #f5f5f5;
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
        }
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 16px;
        }
        /* 👈 ENHANCED: Hero Banner - More premium gradients, shadows, and animations */
        .hero-banner {
          overflow: hidden;
          border-radius: 0 0 24px 24px;
          box-shadow: 0 20px 60px rgba(0,0,0,0.1);
        }
        .banner-slide {
          height: 500px;
          position: relative;
        }
        .banner-overlay {
          height: 100%;
          background-size: cover;
          background-position: center;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }
        .banner-overlay::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, rgba(0, 0, 0, 0.4), rgba(22, 119, 255, 0.2));
          z-index: 1;
        }
        .banner-content {
          z-index: 2;
          text-align: center;
          color: white;
          max-width: 800px;
          padding: 0 20px;
        }
        .banner-title {
          font-size: 3rem !important;
          font-weight: 700;
          margin-bottom: 16px !important;
          text-shadow: 2px 2px 8px rgba(0,0,0,0.5);
          background: linear-gradient(45deg, #fff, #f0f8ff);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .banner-desc {
          font-size: 1.2rem !important;
          margin-bottom: 32px !important;
          opacity: 0.95;
          text-shadow: 1px 1px 4px rgba(0,0,0,0.3);
        }
        .banner-cta {
          background: linear-gradient(45deg, #1677ff, #40a9ff);
          border: none;
          padding: 16px 32px;
          font-size: 1.1rem;
          border-radius: 50px;
          transition: all 0.3s ease;
          box-shadow: 0 8px 20px rgba(22, 119, 255, 0.3);
        }
        .banner-cta:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 25px rgba(22, 119, 255, 0.4);
        }
        /* Categories Section - Enhanced with glassmorphism effect */
        .categories-section {
          padding: 80px 0;
          background: white;
        }
        .section-title {
          text-align: center;
          color: #1677ff !important;
          font-weight: 700;
          position: relative;
        }
        .section-title::after {
          content: '';
          display: block;
          width: 60px;
          height: 4px;
          background: linear-gradient(45deg, #1677ff, #40a9ff);
          margin: 12px auto;
          border-radius: 2px;
          box-shadow: 0 2px 8px rgba(22, 119, 255, 0.3);
        }
        .category-image {
          border-radius: 16px 16px 0 0;
          overflow: hidden;
        }
        .category-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(22, 119, 255, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        .category-card:hover .category-overlay {
          opacity: 1;
        }
        .category-icon {
          font-size: 4rem;
          color: white;
        }
        .category-card {
          border: none;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          border-radius: 16px;
          transition: all 0.3s ease;
          overflow: hidden;
          backdrop-filter: blur(10px);
          background: rgba(255,255,255,0.8);
        }
        .category-card:hover {
          box-shadow: 0 16px 40px rgba(0,0,0,0.15), 0 0 20px rgba(22,119,255,0.2);
          transform: translateY(-5px);
        }
        /* Featured Products - Enhanced shadows and glow */
        .featured-products-section {
          padding: 80px 0;
          background: #f8f9fa;
        }
        .product-image {
          position: relative;
          border-radius: 12px 12px 0 0;
          overflow: hidden;
        }
        .hot-tag {
          position: absolute;
          top: 8px;
          right: 8px;
          z-index: 2;
        }
        .product-card {
          border: none;
          box-shadow: 0 8px 24px rgba(0,0,0,0.08);
          border-radius: 12px;
          transition: all 0.3s ease;
          height: 100%;
          background: linear-gradient(145deg, #ffffff, #f8f9fa);
        }
        .product-card:hover {
          box-shadow: 0 16px 40px rgba(0,0,0,0.15), 0 0 20px rgba(211,47,47,0.1);
          transform: translateY(-8px);
        }
        /* Benefits Section */
        .benefits-section {
          padding: 80px 0;
          background: white;
        }
        .benefit-icon {
          margin-bottom: 16px;
          transition: transform 0.3s ease;
        }
        .benefit-icon:hover {
          transform: scale(1.1);
        }
        /* Newsletter Section - Enhanced glass effect */
        .newsletter-section {
          padding: 80px 0;
          background: linear-gradient(135deg, #1677ff, #40a9ff);
          color: white;
        }
        .newsletter-section .ant-typography {
          color: white !important;
        }
        .newsletter-section .ant-form-item {
          margin-bottom: 0;
        }
        .newsletter-section .ant-input {
          background: rgba(255,255,255,0.1) !important;
          border: 1px solid rgba(255,255,255,0.2) !important;
          backdrop-filter: blur(10px);
        }
        .newsletter-section .ant-btn {
          background: rgba(255,255,255,0.2) !important;
          border: 1px solid rgba(255,255,255,0.3) !important;
          backdrop-filter: blur(10px);
        }
        .slick-slide {
          padding: 10px 5px;
        }
        .slick-track {
          display: flex !important;
          align-items: stretch;
        }
        .product-card .ant-card {
          transition: all 0.3s ease;
        }
        .product-card:hover .ant-card {
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
          transform: translateY(-6px);
        }
        .ant-card-meta-title {
          font-size: 14px !important;
        }
        .ant-card-meta-description {
          font-size: 12px !important;
          color: #777;
        }
        /* Responsive */
        @media (max-width: 768px) {
          .banner-title {
            font-size: 2rem !important;
          }
          .banner-desc {
            font-size: 1rem !important;
          }
          .categories-section,
          .featured-products-section,
          .benefits-section,
          .newsletter-section {
            padding: 40px 0;
          }
          .section-title {
            font-size: 1.5rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;