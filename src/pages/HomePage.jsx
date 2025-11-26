import React, { useState, useEffect } from "react";
import {
  Carousel,
  Row,
  Col,
  Button,
  Card,
  Spin,
  Typography,
  message,
  Tag,
} from "antd";
import {
  FireFilled,
  ShoppingCartOutlined,
  HeartOutlined,
  HeartFilled,
  RightOutlined,
  LeftOutlined,
  ClockCircleOutlined,
  StarFilled,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../api/axiosConfig";
import productService from "../api/productService";
import wishlistService from "../api/wishlistService";

const { Title, Text } = Typography;

const HomePage = () => {
  const navigate = useNavigate();

  // ================== STATE ==================
  const [bannerSlides, setBannerSlides] = useState([]);
  const [bannerLoading, setBannerLoading] = useState(true);
  const [rootCategories, setRootCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [bestSellers, setBestSellers] = useState([]);
  const [bestSellersLoading, setBestSellersLoading] = useState(true);
  const [newProducts, setNewProducts] = useState([]);
  const [newProductsLoading, setNewProductsLoading] = useState(true);
  const [wishlistProductIds, setWishlistProductIds] = useState(new Set());

  // ================== FETCH WISHLIST ==================
  useEffect(() => {
    const fetchWishlistIds = async () => {
      try {
        const res = await wishlistService.getMyWishlist();
        // Dựa vào API response structure của bạn
        const items = res?.data?.items || res?.items || [];
        const ids = new Set(items.map(item => item.productId));
        setWishlistProductIds(ids);
      } catch (err) {
        console.log("Chưa đăng nhập hoặc lỗi wishlist:", err);
      }
    };
    fetchWishlistIds();
  }, []);

  // ================== WISHLIST HANDLER ==================
  const toggleWishlist = async (productId) => {
    try {
      if (wishlistProductIds.has(productId)) {
        // Xóa khỏi wishlist
        await wishlistService.removeFromWishlist(productId);
        setWishlistProductIds(prev => {
          const next = new Set(prev);
          next.delete(productId);
          return next;
        });
        message.success("Đã xóa khỏi danh sách yêu thích");
      } else {
        // Thêm vào wishlist
        await wishlistService.addToWishlist(productId);
        setWishlistProductIds(prev => new Set(prev).add(productId));
        message.success("Đã thêm vào danh sách yêu thích");
      }
    } catch (error) {
      const msg = error?.response?.data?.message || "Vui lòng đăng nhập để sử dụng";
      if (msg.includes("đăng nhập") || error.response?.status === 401) {
        message.warning("Vui lòng đăng nhập để thêm yêu thích");
        navigate("/login");
      } else {
        message.error(msg);
      }
    }
  };

  // ================== FETCH BANNERS ==================
  useEffect(() => {
    const fetchBanners = async () => {
      try {
        setBannerLoading(true);
        const res = await api.get("/api/banners");
        const banners = res.data.data || res.data.content || res.data || [];
        const active = banners
          .filter((b) => b.active)
          .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        setBannerSlides(active);
      } catch (err) {
        message.error("Không tải được banner");
      } finally {
        setBannerLoading(false);
      }
    };
    fetchBanners();
  }, []);

  // ================== FETCH ROOT CATEGORIES ==================
  useEffect(() => {
    const fetchRootCategories = async () => {
      try {
        setCategoriesLoading(true);
        const res = await api.get("/api/categories/roots");
        const roots = (res.data.data || res.data || []).sort(
          (a, b) => (b.productCount || 0) - (a.productCount || 0)
        );
        setRootCategories(roots);
      } catch (err) {
        message.error("Không tải được danh mục");
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchRootCategories();
  }, []);

  // ================== FETCH SẢN PHẨM BÁN CHẠY ==================
  useEffect(() => {
    const fetchBestSellers = async () => {
      try {
        setBestSellersLoading(true);
        const res = await api.get("/api/orders/best-sellers", { params: { limit: 12 } });
        const raw = res.data.data || res.data || [];
        const mapped = raw.map((p) => ({
          id: p.id,
          name: p.name || "Sản phẩm",
          price: Number(p.price) || 0,
          originalPrice: Number(p.price) || 0,
          image: p.imageUrl || p.images?.[0]?.imageUrl || "https://via.placeholder.com/300x300.png?text=No+Image",
          brand: p.brandName || "Không rõ",
          rating: Number(p.averageRating) || 0,
          reviews: p.reviewCount || 0,
        }));
        setBestSellers(mapped);
      } catch (err) {
        message.error("Không tải được sản phẩm bán chạy");
      } finally {
        setBestSellersLoading(false);
      }
    };
    fetchBestSellers();
  }, []);

  // ================== FETCH SẢN PHẨM MỚI ==================
  useEffect(() => {
    const fetchNewProducts = async () => {
      try {
        setNewProductsLoading(true);
        const res = await productService.getAllProducts();
        let rawProducts = res.data || res || [];

        rawProducts = rawProducts.sort((a, b) => {
          if (b.createdAt && a.createdAt) {
            return new Date(b.createdAt) - new Date(a.createdAt);
          }
          return b.id - a.id;
        });

        const mapped = rawProducts.map((p) => {
          const firstImage =
            p.images && p.images.length > 0
              ? p.images[0].imageUrl
              : "https://via.placeholder.com/300x300.png?text=No+Image";

          return {
            id: p.id,
            name: p.name || "Sản phẩm mới",
            price: Number(p.price) || 0,
            image: firstImage,
            brand: p.brandName || p.categoryName || "Không rõ",
            rating: Number(p.averageRating) || 0,
            reviews: p.reviewCount || 0,
          };
        });
        setNewProducts(mapped);
      } catch (err) {
        console.error(err);
        message.error("Không tải được sản phẩm mới");
      } finally {
        setNewProductsLoading(false);
      }
    };
    fetchNewProducts();
  }, []);

  // ================== CATEGORY CARD COMPONENT ==================
  const CategoryCard = ({ category }) => (
    <Card
      className="category-card"
      hoverable
      cover={
        <div className="category-image-container">
          <img
            alt={category.name}
            src={category.imageUrl || "https://via.placeholder.com/400x220.png?text=Category"}
            className="category-image"
          />
          <div className="category-overlay">
            <Text className="overlay-text">Khám phá ngay</Text>
          </div>
        </div>
      }
      onClick={() => navigate(`/products?category=${category.id}`)}
      bodyStyle={{ textAlign: "center", padding: "20px 16px" }}
    >
      <Title level={4} className="category-title">
        {category.name}
      </Title>
      <Text type="secondary" className="category-count">
        {category.productCount || 0} sản phẩm
      </Text>
      <Button type="primary" className="category-button" icon={<RightOutlined />}>
        Khám phá
      </Button>
    </Card>
  );

  // ================== PRODUCT CARD COMPONENT ==================
  const ProductCard = ({ product, isNew = false }) => {
    const [hovered, setHovered] = useState(false);
    const isInWishlist = wishlistProductIds.has(product.id);

    const handleCardClick = () => {
      navigate(`/products/${product.id}`);
    };

    const handleWishlistClick = (e) => {
      e.stopPropagation(); // QUAN TRỌNG: ngăn không cho click lan ra card
      toggleWishlist(product.id);
    };

    const handleDetailClick = (e) => {
      e.stopPropagation(); // QUAN TRỌNG: ngăn không cho click lan ra card
      navigate(`/products/${product.id}`);
    };

    return (
      <Card
        className={`product-card ${hovered ? 'product-card-hovered' : ''}`}
        hoverable
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleCardClick}
        bodyStyle={{ padding: 0 }}
      >
        <div className="product-image-container">
          {isNew && (
            <div className="new-tag">
              <ClockCircleOutlined className="new-tag-icon" /> MỚI
            </div>
          )}
          <img
            src={product.image}
            alt={product.name}
            className="product-image"
          />
          <div className={`product-hover-overlay ${hovered ? 'overlay-visible' : ''}`}>
            <div className="product-actions">
              <Button 
                type="primary" 
                size="large" 
                icon={<RightOutlined />}
                className="action-button"
                onClick={handleDetailClick}
              >
                Xem chi tiết
              </Button>
              <Button
                size="large"
                shape="circle"
                icon={isInWishlist ? <HeartFilled /> : <HeartOutlined />}
                className={`wishlist-button ${isInWishlist ? 'wishlist-active' : ''}`}
                onClick={handleWishlistClick}
              />
            </div>
          </div>
        </div>

        <div className="product-info">
          <Text className="product-brand">{product.brand}</Text>
          <Title level={5} className="product-name">
            {product.name}
          </Title>
          <div className="product-footer">
            <div className="price-section">
              <Text strong className="product-price">
                {product.price.toLocaleString("vi-VN")} ₫
              </Text>
            </div>
            {product.rating > 0 && (
              <div className="rating-section">
                <StarFilled className="star-icon" />
                <Text className="rating-text">
                  {product.rating.toFixed(1)}
                </Text>
                <Text className="review-count">
                  ({product.reviews})
                </Text>
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  };

  // ================== CAROUSEL SETTINGS ==================
  const carouselSettings = {
    dots: true,
    infinite: true,
    speed: 700,
    slidesToShow: 5,
    slidesToScroll: 5,
    autoplay: true,
    autoplaySpeed: 4500,
    pauseOnHover: true,
    arrows: true,
    nextArrow: <Button className="carousel-arrow next-arrow" shape="circle" icon={<RightOutlined />} />,
    prevArrow: <Button className="carousel-arrow prev-arrow" shape="circle" icon={<LeftOutlined />} />,
    responsive: [
      { breakpoint: 1600, settings: { slidesToShow: 4, slidesToScroll: 4 } },
      { breakpoint: 1200, settings: { slidesToShow: 3, slidesToScroll: 3 } },
      { breakpoint: 992, settings: { slidesToShow: 3, slidesToScroll: 3 } },
      { breakpoint: 768, settings: { slidesToShow: 2, slidesToScroll: 2 } },
      { breakpoint: 576, settings: { slidesToShow: 1, slidesToScroll: 1 } },
    ],
  };

  // ================== RENDER ==================
  return (
    <div className="homepage">
      {/* ================== HERO BANNER ================== */}
      <section className="hero-section">
        {bannerLoading ? (
          <div className="banner-loading">
            <Spin size="large" />
          </div>
        ) : bannerSlides.length === 0 ? (
          <div className="default-banner">
            <div className="banner-content">
              <Title level={1} className="banner-title">SPORTSHOP</Title>
              <Text className="banner-subtitle">Chào mừng bạn đến với cửa hàng thể thao!</Text>
              <Button type="primary" size="large" className="banner-button" onClick={() => navigate("/products")}>
                Mua sắm ngay
              </Button>
            </div>
          </div>
        ) : (
          <Carousel autoplay effect="fade" className="hero-carousel">
            {bannerSlides.map((slide) => (
              <div key={slide.id} className="banner-slide">
                <div 
                  className="banner-image"
                  style={{ backgroundImage: `url(${slide.imageUrl})` }}
                />
                <div className="banner-overlay">
                  <div className="banner-text-content">
                    {slide.title && <Title level={1} className="banner-title">{slide.title}</Title>}
                    {slide.subtitle && <Title level={3} className="banner-subtitle">{slide.subtitle}</Title>}
                    <Button 
                      type="primary" 
                      size="large" 
                      className="banner-button"
                      onClick={() => navigate(slide.linkUrl || "/products")}
                    >
                      {slide.buttonText || "Mua ngay"}
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </Carousel>
        )}
      </section>

      {/* ================== DANH MỤC NỔI BẬT ================== */}
      <section className="categories-section">
        <div className="section-container">
          <div className="section-header">
            <Title level={2} className="section-title">Danh Mục Nổi Bật</Title>
            <Text className="section-subtitle">Khám phá các môn thể thao yêu thích của bạn</Text>
          </div>
          {categoriesLoading ? (
            <div className="loading-container">
              <Spin size="large" />
            </div>
          ) : (
            <Row gutter={[24, 32]} className="categories-grid">
              {rootCategories.map((cat) => (
                <Col xs={12} sm={12} md={8} lg={6} key={cat.id}>
                  <CategoryCard category={cat} />
                </Col>
              ))}
            </Row>
          )}
        </div>
      </section>

      {/* ================== SẢN PHẨM MỚI ================== */}
      <section className="new-products-section">
        <div className="section-container">
          <div className="section-header">
            <Title level={2} className="section-title">
              <ClockCircleOutlined className="section-icon new-icon" />
              Sản Phẩm Mới
            </Title>
            <Text className="section-subtitle">Cập nhật liên tục những món đồ mới nhất</Text>
          </div>

          {newProductsLoading ? (
            <div className="loading-container">
              <Spin size="large" tip="Đang tải sản phẩm mới..." />
            </div>
          ) : newProducts.length === 0 ? (
            <div className="empty-state">
              <Text className="empty-text">Chưa có sản phẩm mới</Text>
            </div>
          ) : (
            <div className="products-carousel">
              <Carousel {...carouselSettings}>
                {newProducts.map((product) => (
                  <div key={product.id}>
                    <ProductCard product={product} isNew={true} />
                  </div>
                ))}
              </Carousel>
            </div>
          )}
        </div>
      </section>

      {/* ================== SẢN PHẨM BÁN CHẠY ================== */}
      <section className="best-sellers-section">
        <div className="section-container">
          <div className="section-header">
            <Title level={2} className="section-title">
              <FireFilled className="section-icon hot-icon" />
              Bán Chạy Nhất
            </Title>
            <Text className="section-subtitle">Những sản phẩm được yêu thích nhất</Text>
          </div>
          {bestSellersLoading ? (
            <div className="loading-container">
              <Spin size="large" />
            </div>
          ) : (
            <Row gutter={[24, 32]} className="products-grid">
              {bestSellers.map((p) => (
                <Col xs={12} sm={12} md={8} lg={6} xl={4} key={p.id}>
                  <ProductCard product={p} />
                </Col>
              ))}
            </Row>
          )}
        </div>
      </section>

      {/* ================== INLINE STYLES ================== */}
      <style jsx>{`
        .homepage {
          font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
          background: #ffffff;
        }

        /* ================== HERO SECTION ================== */
        .hero-section {
          position: relative;
          height: 70vh;
          min-height: 500px;
          overflow: hidden;
        }

        .banner-loading {
          height: 100%;
          background: linear-gradient(135deg, #001529 0%, #003366 100%);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .default-banner {
          height: 100%;
          background: linear-gradient(135deg, #001529 0%, #003366 100%);
          color: #fff;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
        }

        .banner-content {
          max-width: 600px;
          padding: 0 24px;
        }

        .banner-title {
          color: #fff !important;
          font-size: 4rem !important;
          margin-bottom: 16px !important;
          text-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .banner-subtitle {
          font-size: 1.5rem;
          margin-bottom: 32px;
          display: block;
          opacity: 0.9;
        }

        .banner-button {
          height: 48px;
          padding: 0 32px;
          font-size: 16px;
          border-radius: 24px;
          background: linear-gradient(135deg, #ff4d4f 0%, #ff7a45 100%);
          border: none;
          box-shadow: 0 8px 25px rgba(255, 77, 79, 0.3);
        }

        .hero-carousel {
          height: 100%;
        }

        .hero-carousel :global(.slick-dots) {
          bottom: 30px;
        }

        .hero-carousel :global(.slick-dots li button) {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.5);
        }

        .hero-carousel :global(.slick-dots li.slick-active button) {
          background: #fff;
          width: 30px;
          border-radius: 10px;
        }

        .banner-slide {
          position: relative;
          height: 70vh;
        }

        .banner-image {
          height: 100%;
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        }

        .banner-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0.4) 50%, transparent 100%);
          display: flex;
          align-items: center;
        }

        .banner-text-content {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
          color: #fff;
        }

        .banner-text-content .banner-title {
          font-size: 3.5rem !important;
          margin-bottom: 16px !important;
          text-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .banner-text-content .banner-subtitle {
          font-size: 1.75rem !important;
          color: #fff !important;
          font-weight: 400;
          margin-bottom: 32px !important;
          opacity: 0.9;
        }

        /* ================== SECTION STYLES ================== */
        .section-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 0 24px;
        }

        .section-header {
          text-align: center;
          margin-bottom: 60px;
        }

        .section-title {
          font-size: 2.5rem !important;
          margin-bottom: 16px !important;
          background: linear-gradient(135deg, #1890ff 0%, #722ed1 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          position: relative;
          display: inline-block;
        }

        .section-title::after {
          content: '';
          position: absolute;
          bottom: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 80px;
          height: 4px;
          background: linear-gradient(90deg, #1890ff, #722ed1);
          border-radius: 2px;
        }

        .section-subtitle {
          font-size: 1.125rem;
          color: #666;
        }

        .section-icon {
          margin-right: 12px;
        }

        .new-icon {
          color: #52c41a;
        }

        .hot-icon {
          color: #ff4d4f;
        }

        /* ================== CATEGORIES SECTION ================== */
        .categories-section {
          padding: 100px 0;
          background: linear-gradient(135deg, #fafafa 0%, #f0f5ff 100%);
          position: relative;
        }

        .categories-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #1890ff, #69c0ff, #1890ff);
        }

        .category-card {
          border-radius: 20px;
          overflow: hidden;
          border: none;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
          transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
          position: relative;
        }

        .category-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #ff4d4f, #1890ff, #52c41a);
          z-index: 1;
        }

        .category-card:hover {
          transform: translateY(-12px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .category-image-container {
          height: 220px;
          overflow: hidden;
          position: relative;
        }

        .category-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.6s ease;
        }

        .category-card:hover .category-image {
          transform: scale(1.1);
        }

        .category-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, transparent 40%, rgba(0, 0, 0, 0.7) 100%);
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding: 20px;
          opacity: 0;
          transition: all 0.3s ease;
        }

        .category-card:hover .category-overlay {
          opacity: 1;
        }

        .overlay-text {
          color: #fff;
          font-size: 16px;
          font-weight: 600;
          transform: translateY(20px);
          transition: transform 0.3s ease;
        }

        .category-card:hover .overlay-text {
          transform: translateY(0);
        }

        .category-title {
          margin: 0 0 8px 0 !important;
          font-size: 1.25rem !important;
        }

        .category-count {
          font-size: 14px;
        }

        .category-button {
          margin-top: 12px;
          border-radius: 20px;
          height: 40px;
          padding: 0 24px;
        }

        /* ================== NEW PRODUCTS SECTION ================== */
        .new-products-section {
          padding: 100px 0;
          background: linear-gradient(135deg, #ffffff 0%, #f6ffed 100%);
          position: relative;
        }

        .new-products-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #52c41a, #73d13d, #52c41a);
        }

        /* ================== BEST SELLERS SECTION ================== */
        .best-sellers-section {
          padding: 100px 0;
          background: linear-gradient(135deg, #f9f9f9 0%, #ffffff 100%);
          position: relative;
        }

        .best-sellers-section::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #ff4d4f, #faad14, #ff4d4f);
        }

        /* ================== PRODUCT CARD STYLES ================== */
        .product-card {
          border-radius: 20px;
          overflow: hidden;
          border: none;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.08);
          transition: all 0.3s ease;
          position: relative;
          background: #fff;
          cursor: pointer;
        }

        .product-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          border-radius: 20px;
          padding: 2px;
          background: linear-gradient(135deg, #ff4d4f, #1890ff, #52c41a);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: 1;
        }

        .product-card:hover::before {
          opacity: 1;
        }

        .product-card-hovered {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .product-image-container {
          position: relative;
          overflow: hidden;
          border-radius: 20px 20px 0 0;
        }

        .product-image {
          width: 100%;
          height: 280px;
          object-fit: cover;
          transition: all 0.5s ease;
        }

        .product-card:hover .product-image {
          transform: scale(1.08);
        }

        .new-tag {
          position: absolute;
          top: 12px;
          left: 12px;
          z-index: 10;
          font-weight: 700;
          padding: 6px 12px;
          border-radius: 20px;
          background: linear-gradient(135deg, #ff4d4f, #ff7a45);
          color: #fff;
          font-size: 12px;
          box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
          animation: pulse 2s infinite;
        }

        .new-tag-icon {
          margin-right: 4px;
        }

        @keyframes pulse {
          0% {
            box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
          }
          50% {
            box-shadow: 0 4px 20px rgba(255, 77, 79, 0.6);
          }
          100% {
            box-shadow: 0 4px 12px rgba(255, 77, 79, 0.3);
          }
        }

        .product-hover-overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to bottom, transparent 40%, rgba(0, 0, 0, 0.7) 100%);
          display: flex;
          align-items: flex-end;
          justify-content: center;
          padding: 20px;
          opacity: 0;
          transition: all 0.3s ease;
        }

        .overlay-visible {
          opacity: 1;
        }

        .product-actions {
          display: flex;
          gap: 8px;
          transform: translateY(20px);
          transition: transform 0.3s ease;
        }

        .product-card:hover .product-actions {
          transform: translateY(0);
        }

        .action-button {
          border-radius: 20px;
          height: 40px;
          padding: 0 20px;
          background: linear-gradient(135deg, #1890ff, #096dd9);
          border: none;
        }

        .wishlist-button {
          background: #fff;
          color: #ccc;
          border: 2px solid #eee;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          transition: all 0.3s ease;
        }

        .wishlist-button:hover {
          color: #ff4d4f;
          border-color: #ff4d4f;
          transform: scale(1.1);
        }

        .wishlist-active {
          background: #ff4d4f !important;
          color: white !important;
          border-color: #ff4d4f !important;
          animation: heartbeat 1.5s ease-in-out infinite both;
        }

        @keyframes heartbeat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }

        .product-info {
          padding: 16px;
        }

        .product-brand {
          font-size: 13px;
          color: #666;
          display: block;
        }

        .product-name {
          margin: 8px 0 12px 0 !important;
          height: 48px;
          overflow: hidden;
          font-size: 14px !important;
          line-height: 1.4 !important;
        }

        .product-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .product-price {
          font-size: 18px;
          color: #ff4d4f;
        }

        .rating-section {
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .star-icon {
          color: #FAAD14;
          font-size: 14px;
        }

        .rating-text {
          color: #FAAD14;
          font-size: 14px;
        }

        .review-count {
          color: #999;
          font-size: 12px;
        }

        /* ================== CAROUSEL STYLES ================== */
        .products-carousel {
          position: relative;
          padding: 0 40px;
        }

        .carousel-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          z-index: 10;
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: #fff;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }

        .carousel-arrow:hover {
          background: #1890ff;
          color: #fff;
          transform: translateY(-50%) scale(1.1);
        }

        .prev-arrow {
          left: -20px;
        }

        .next-arrow {
          right: -20px;
        }

        .products-carousel :global(.slick-list) {
          padding: 20px 0;
          margin: 0 -12px;
        }

        .products-carousel :global(.slick-slide > div) {
          padding: 0 12px;
        }

        /* ================== LOADING & EMPTY STATES ================== */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 80px 20px;
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
        }

        .empty-text {
          font-size: 18px;
          color: #999;
        }

        /* ================== RESPONSIVE DESIGN ================== */
        @media (max-width: 768px) {
          .banner-title {
            font-size: 2.5rem !important;
          }

          .banner-subtitle {
            font-size: 1.25rem !important;
          }

          .section-title {
            font-size: 2rem !important;
          }

          .products-carousel {
            padding: 0 20px;
          }

          .carousel-arrow {
            width: 40px;
            height: 40px;
          }

          .prev-arrow {
            left: -10px;
          }

          .next-arrow {
            right: -10px;
          }

          .categories-grid,
          .products-grid {
            margin: 0 -12px;
          }
        }

        @media (max-width: 576px) {
          .hero-section {
            height: 50vh;
            min-height: 400px;
          }

          .banner-slide {
            height: 50vh;
          }

          .banner-title {
            font-size: 2rem !important;
          }

          .section-title {
            font-size: 1.75rem !important;
          }

          .product-image {
            height: 200px;
          }

          .categories-section,
          .new-products-section,
          .best-sellers-section {
            padding: 60px 0;
          }
        }
      `}</style>
    </div>
  );
};

export default HomePage;