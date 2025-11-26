// src/pages/WishlistPage.jsx
import React, { useState, useEffect } from "react";
import {
  Card,
  Row,
  Col,
  Typography,
  Spin,
  Empty,
  Button,
  message,
  Space,
  Image,
  Tag,
  Popconfirm,
  Divider,
} from "antd";
import {
  HeartFilled,
  HeartOutlined,
  DeleteOutlined,
  ShoppingCartOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import wishlistService from "../api/wishlistService";

const { Title, Text } = Typography;

const WishlistPage = () => {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const res = await wishlistService.getMyWishlist();
      const items = res.items || [];
      setWishlist(items);
    } catch (error) {
      message.error("Không thể tải danh sách yêu thích: " + (error?.response?.data?.message || error.message));
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const handleRemove = (productId) => {
    return async () => {
      try {
        await wishlistService.removeFromWishlist(productId);
        message.success("Đã xóa khỏi danh sách yêu thích");
        setWishlist(prev => prev.filter(item => item.productId !== productId));
      } catch (error) {
        message.error("Xóa thất bại: " + (error?.response?.data?.message || "Lỗi hệ thống"));
      }
    };
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Spin size="large" tip="Đang tải danh sách yêu thích..." />
      </div>
    );
  }

  if (wishlist.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '48px 24px' }}>
        <Card style={{ maxWidth: 800, margin: '0 auto', borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
          <Empty
            image={<HeartOutlined style={{ fontSize: 80, color: '#ff4d4f' }} />}
            description={
              <Title level={3} style={{ color: '#666' }}>
                Danh sách yêu thích của bạn đang trống
              </Title>
            }
          >
            <Text type="secondary" style={{ fontSize: 16, display: 'block', marginBottom: 24 }}>
              Hãy thêm những sản phẩm bạn thích để lưu lại và mua sau nhé!
            </Text>
            <Button
              type="primary"
              size="large"
              icon={<ShoppingCartOutlined />}
              style={{ borderRadius: 30, padding: '0 40px', height: 48 }}
              onClick={() => navigate("/products")}
            >
              Tiếp tục mua sắm
            </Button>
          </Empty>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f5', padding: '32px 24px' }}>
      <div style={{ maxWidth: 1400, margin: '0 auto' }}>
        {/* Header */}
        <Card style={{ borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', marginBottom: 32 }}>
          <Space align="center" size="middle">
            <HeartFilled style={{ fontSize: 32, color: '#eb2f96' }} />
            <div>
              <Title level={2} style={{ margin: 0, color: '#1a1a1a' }}>
                Danh sách yêu thích
              </Title>
              <Text type="secondary">
                Bạn đang có <strong>{wishlist.length}</strong> sản phẩm yêu thích
              </Text>
            </div>
          </Space>
        </Card>

        {/* Product Grid */}
        <Row gutter={[24, 24]}>
          {wishlist.map((item) => (
            <Col key={item.id} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
                style={{
                  borderRadius: 16,
                  overflow: 'hidden',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                  transition: 'all 0.3s',
                }}
                bodyStyle={{ padding: 16 }}
                cover={
                  <div
                    style={{ height: 280, overflow: 'hidden', cursor: 'pointer' }}
                    onClick={() => navigate(`/products/${item.productId}`)}
                  >
                    <Image
                      alt={item.productName}
                      src={item.productImageUrl}
                      fallback="https://via.placeholder.com/300x300?text=No+Image"
                      preview={false}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        transition: 'transform 0.5s',
                      }}
                      className="group-hover:scale-110"
                    />
                  </div>
                }
                actions={[
                  <Popconfirm
                    key="delete"
                    title="Xóa khỏi yêu thích?"
                    description="Bạn chắc chắn muốn xóa sản phẩm này?"
                    onConfirm={handleRemove(item.productId)}
                    okText="Xóa"
                    cancelText="Hủy"
                    okButtonProps={{ danger: true }}
                  >
                    <Button type="text" danger icon={<DeleteOutlined />}>
                      Xóa
                    </Button>
                  </Popconfirm>,
                ]}
              >
                <div
                  onClick={() => navigate(`/products/${item.productId}`)}
                  style={{ cursor: 'pointer' }}
                >
                  <Title level={4} style={{ margin: '0 0 8px 0', lineHeight: 1.4 }} ellipsis={{ rows: 2 }}>
                    {item.productName}
                  </Title>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Text strong type="danger" style={{ fontSize: 20 }}>
                      {Number(item.productPrice).toLocaleString("vi-VN")} ₫
                    </Text>
                    <Tag icon={<HeartFilled />} color="pink">
                      Yêu thích
                    </Tag>
                  </Space>
                </div>
              </Card>
            </Col>
          ))}
        </Row>

        <Divider />

        <div style={{ textAlign: 'center' }}>
          <Button
            type="default"
            size="large"
            icon={<ShoppingCartOutlined />}
            style={{ borderRadius: 30, padding: '0 40px' }}
            onClick={() => navigate("/products")}
          >
            Tiếp tục mua sắm
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WishlistPage;