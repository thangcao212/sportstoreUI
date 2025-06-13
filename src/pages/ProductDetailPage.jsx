import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Row, Col, Typography, Button, Image, message, Space, Radio, Spin, InputNumber, Breadcrumb, Tabs
} from 'antd';
import { HeartOutlined, ShoppingOutlined, CarOutlined } from '@ant-design/icons';
import productService from '../api/productService';
import cartService from '../api/cartService';
import useAuth from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;

const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState('');
  const { isAuthenticated, setIntendedPath } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await productService.getProductById(id);
      const productData = response;
      setProduct(productData);
      if (productData?.images?.length > 0) {
        setPreviewImage(productData.images[0].imageUrl);
      } else {
        setPreviewImage('https://via.placeholder.com/800x800.png?text=Ảnh+sản+phẩm');
      }
    } catch (err) {
      message.error(err.message || 'Không thể tải chi tiết sản phẩm.');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      const currentPath = window.location.pathname + window.location.search;
      console.log('Saving intendedPath:', currentPath);
      setIntendedPath(currentPath);
      localStorage.setItem('intendedPath', currentPath);
      message.warning('Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
      navigate('/login');
      return;
    }

    if (!selectedSize) {
      return message.warning('Vui lòng chọn kích thước trước khi thêm vào giỏ.');
    }

    const selectedStock = product.sizes?.find((s) => s.size === selectedSize)?.stockQuantity || 0;
    if (quantity <= 0) {z
      return message.error('Số lượng sản phẩm phải lớn hơn 0.');
    }
    if ((quantity+1) >= selectedStock) {
      return message.error(`Số lượng tối đa cho size ${selectedSize} là ${selectedStock}. Vui lòng chọn lại số lượng.`);
    }

    try {
      await cartService.addToCart(product.id, quantity, selectedSize);
      message.success(`Đã thêm ${quantity} sản phẩm "${product.name}" (Size: ${selectedSize}) vào giỏ hàng!`);
      setQuantity(1);
      setSelectedSize('');
    } catch (err) {
      message.error(err.message || 'Lỗi khi thêm sản phẩm vào giỏ hàng.');
    }
  };

  if (loading) return <Spin style={{ display: 'block', margin: '100px auto' }} size="large" tip="Đang tải dữ liệu sản phẩm..." />;
  if (!product) return (
    <div style={{ textAlign: 'center', padding: '50px' }}>
      <Title level={4} type="danger">Không tìm thấy sản phẩm</Title>
      <Paragraph>Sản phẩm bạn tìm kiếm có thể đã bị xóa hoặc không tồn tại.</Paragraph>
      <Button type="primary" onClick={() => window.history.back()}>Quay lại</Button>
    </div>
  );

  const currentSelectedSizeStock = product.sizes?.find((s) => s.size === selectedSize)?.stockQuantity || 0;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px 16px' }}>
      <Breadcrumb style={{ marginBottom: '20px', fontSize: '13px' }}>
        <Breadcrumb.Item href="/">Trang chủ</Breadcrumb.Item>
        <Breadcrumb.Item href="/products">Sản phẩm</Breadcrumb.Item>
        {product.categoryName && <Breadcrumb.Item>{product.categoryName}</Breadcrumb.Item>}
        <Breadcrumb.Item>{product.name}</Breadcrumb.Item>
      </Breadcrumb>

      <Row gutter={[{ xs: 16, sm: 20, md: 28, lg: 32 }, 16]}>
        {/* --- Cột Thumbnails --- */}
        <Col xs={24} sm={24} md={3} lg={2}>
          <Space direction="vertical" size={8} style={{ width: '100%' }}>
            {product.images?.slice(0, 6).map((img, index) => (
              <div
                key={img.id || index}
                style={{
                  border: previewImage === img.imageUrl ? '2px solid #161616' : '1px solid #eaeaea',
                  borderRadius: '4px',
                  padding: '2px',
                  cursor: 'pointer',
                  background: '#ffffff',
                  transition: 'border-color 0.2s ease-in-out',
                }}
                onClick={() => setPreviewImage(img.imageUrl)}
                onMouseOver={(e) => { if (previewImage !== img.imageUrl) e.currentTarget.style.borderColor = '#888'; }}
                onMouseOut={(e) => { if (previewImage !== img.imageUrl) e.currentTarget.style.borderColor = '#eaeaea'; }}
              >
                <Image
                  src={img.imageUrl}
                  alt={`Ảnh nhỏ ${index + 1} của ${product.name}`}
                  preview={false}
                  style={{ width: '100%', display: 'block', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: '2px' }}
                />
              </div>
            ))}
          </Space>
        </Col>

        {/* --- Cột Ảnh Chính --- */}
        <Col xs={24} sm={24} md={10} lg={11}>
          <div style={{ border: '1px solid #f0f0f0', borderRadius: '4px', background: '#ffffff', padding: '4px', position: 'relative' }}>
            <Image
              src={previewImage}
              alt={`Ảnh chính của ${product.name}`}
              style={{
                width: '100%',
                height: 'auto',
                maxHeight: '600px',
                objectFit: 'contain',
                display: 'block',
                borderRadius: '3px',
              }}
              preview={{
                mask: <div style={{ background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '16px' }}>Xem ảnh lớn</div>
              }}
            />
          </div>
        </Col>

        {/* --- Cột Thông tin Sản phẩm --- */}
        <Col xs={24} sm={24} md={11} lg={11}>
          {product.categoryName && (
            <Text style={{ fontSize: '13px', color: '#666', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'block', marginBottom: '2px' }}>
              {product.categoryName}
            </Text>
          )}
          <Title level={2} style={{ marginTop: 0, marginBottom: '10px', fontWeight: 600, fontSize: '24px', lineHeight: '1.3' }}>
            {product.name}
          </Title>
          <Text style={{ fontSize: '24px', fontWeight: 'bold', color: '#000', display: 'block', marginBottom: '16px' }}>
            {product.price?.toLocaleString('vi-VN')} đ
          </Text>

          {product.sizes && product.sizes.length > 0 && (
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <Text strong style={{ fontSize: '14px' }}>
                  Kích thước: {selectedSize && <Text strong style={{ color: '#000' }}>{selectedSize}</Text>}
                </Text>
                <a href="#size-guide" style={{ fontSize: '13px', color: '#555', textDecoration: 'underline' }}>Hướng dẫn chọn size</a>
              </div>
              <Radio.Group
                value={selectedSize}
                onChange={(e) => {
                  setSelectedSize(e.target.value);
                  setQuantity(1);
                }}
                style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}
              >
                {product.sizes.map((s) => (
                  <Radio.Button
                    key={s.id || s.size}
                    value={s.size}
                    disabled={s.stockQuantity <= 0}
                    style={{
                      minWidth: '50px',
                      height: '38px',
                      lineHeight: '36px',
                      padding: '0 14px',
                      textAlign: 'center',
                      borderRadius: '4px',
                      fontSize: '14px',
                      background: selectedSize === s.size ? '#222222' : (s.stockQuantity <= 0 ? '#f5f5f5' : '#fff'),
                      color: selectedSize === s.size ? '#fff' : (s.stockQuantity <= 0 ? '#bfbfbf' : '#262626'),
                      border: selectedSize === s.size ? '1px solid #222222' : '1px solid #d9d9d9',
                      boxShadow: selectedSize === s.size ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  >
                    {s.size}
                  </Radio.Button>
                ))}
              </Radio.Group>
              {selectedSize && currentSelectedSizeStock <= 0 && (
                <Text type="danger" style={{ display: 'block', marginTop: '10px', fontSize: '13px' }}>
                  Size {selectedSize} đã hết hàng.
                </Text>
              )}
            </div>
          )}

          {selectedSize && currentSelectedSizeStock > 0 && (
            <div style={{ marginBottom: '24px' }}>
              <Text strong style={{ fontSize: '14px', marginRight: '12px' }}>Số lượng:</Text>
              <InputNumber
                min={1}
                max={currentSelectedSizeStock}
                value={quantity}
                onChange={(value) => {
                  const selectedStock = product?.sizes?.find((s) => s.size === selectedSize)?.stockQuantity || 0;
                  if (value > selectedStock) {
                    message.warning(`Số lượng tối đa cho size ${selectedSize} là ${selectedStock}. Vui lòng chọn lại số lượng.`);
                    setQuantity(1);
                  } else if (value < 1) {
                    message.warning('Số lượng phải lớn hơn 0.');
                    setQuantity(1);
                  } else {
                    setQuantity(value);
                  }
                }}
                style={{ width: '70px', height: '38px', verticalAlign: 'middle' }}
              />
              <Text style={{ marginLeft: '10px', fontSize: '13px', color: '#666' }}>
                (Còn {currentSelectedSizeStock} sản phẩm)
              </Text>
            </div>
          )}

          <Button
            size="large"
            block
            icon={<ShoppingOutlined />}
            onClick={handleAddToCart}
            disabled={!selectedSize || quantity <= 0 || currentSelectedSizeStock === 0}
            style={{
              height: '50px',
              fontWeight: 'bold',
              fontSize: '16px',
              background: '#E0CDB6',
              borderColor: '#E0CDB6',
              color: '#3D332A',
              borderRadius: '4px',
              marginBottom: '12px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              transition: 'background-color 0.2s, border-color 0.2s',
            }}
          >
            Thêm vào giỏ
          </Button>
          <Button
            size="large"
            block
            icon={<HeartOutlined />}
            style={{
              height: '50px',
              fontWeight: '600',
              fontSize: '16px',
              color: '#262626',
              borderColor: '#d9d9d9',
              background: '#fff',
              borderRadius: '4px',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
            onClick={() => message.info('Đã thêm vào Danh sách yêu thích!')}
          >
            Yêu thích
          </Button>

          <div style={{ marginTop: '24px', borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
            <Space align="start">
              <CarOutlined style={{ fontSize: '20px', color: '#555', paddingTop: '3px' }} />
              <div>
                <Text strong style={{ display: 'block', fontSize: '14px' }}>Giao hàng nhanh</Text>
                <Text style={{ fontSize: '13px', color: '#666' }}>Miễn phí giao hàng cho đơn hàng trên 500.000đ.</Text>
              </div>
            </Space>
          </div>
        </Col>
      </Row>

      {/* --- Phần Tabs Chi tiết Sản phẩm --- */}
      <Row style={{ marginTop: '40px', borderTop: '1px solid #f0f0f0', paddingTop: '20px' }}>
        <Col span={24}>
          <Tabs
            defaultActiveKey="1"
            tabBarGutter={28}
            renderTabBar={(props, DefaultTabBar) => (
              <DefaultTabBar {...props} style={{ marginBottom: '24px' }} />
            )}
          >
            <TabPane tab={<span style={{ fontSize: '16px', fontWeight: 500, padding: '0 4px' }}>Chi tiết sản phẩm</span>} key="1">
              <Row gutter={[{ xs: 16, md: 32 }, 16]}>
                <Col xs={24} md={product.images && product.images.length > 1 ? 16 : 24}>
                  <Title level={5} style={{ fontWeight: 600, marginBottom: '10px' }}>Thông tin về {product.name}</Title>
                  <Paragraph style={{ color: '#434343', lineHeight: 1.75, fontSize: '15px' }}>
                    {product.description || 'Hiện chưa có mô tả chi tiết cho sản phẩm này. Chúng tôi sẽ cập nhật sớm nhất.'}
                  </Paragraph>
                  {product.description && (
                    <>
                      <Text strong style={{ display: 'block', marginTop: '20px', marginBottom: '10px', fontSize: '15px' }}>Điểm nổi bật:</Text>
                      <ul style={{ paddingLeft: '20px', color: '#434343', lineHeight: 1.75, fontSize: '15px', marginBottom: 0 }}>
                        <li>Chất liệu: Vải {product.categoryName || 'cao cấp'}, thấm hút mồ hôi.</li>
                        <li>Kiểu dáng: {product.name} form chuẩn, tôn dáng.</li>
                        <li>Công nghệ: In chuyển nhiệt bền màu, sắc nét.</li>
                        <li>Xuất xứ: Việt Nam.</li>
                      </ul>
                    </>
                  )}
                </Col>
                {product.images && product.images.length > 1 && (
                  <Col xs={24} md={8} style={{ marginTop: '20px' }}>
                    <Image
                      src={product.images[1]?.imageUrl || product.images[0]?.imageUrl}
                      alt={`Hình ảnh bổ sung cho ${product.name}`}
                      style={{ width: '100%', borderRadius: '4px', border: '1px solid #f0f0f0' }}
                    />
                  </Col>
                )}
              </Row>
            </TabPane>
            <TabPane tab={<span style={{ fontSize: '16px', fontWeight: 500, padding: '0 4px' }}>Kích thước & Vừa vặn</span>} key="2">
              <Title level={5} style={{ fontWeight: 600, marginBottom: '10px' }}>Hướng dẫn chọn Kích thước</Title>
              <Paragraph style={{ color: '#434343', lineHeight: 1.75, fontSize: '15px' }}>
                Để chọn được kích thước phù hợp nhất, bạn vui lòng tham khảo bảng thông số dưới đây hoặc liên hệ với bộ phận CSKH của chúng tôi để được tư vấn chi tiết.
                Các thông số có thể có sai số nhỏ (1-2cm).
              </Paragraph>
              <Paragraph style={{ color: '#434343', fontSize: '15px' }}>Ví dụ: Size L phù hợp với người cao 1m70 - 1m75, nặng 65-75kg.</Paragraph>
            </TabPane>
            <TabPane tab={<span style={{ fontSize: '16px', fontWeight: 500, padding: '0 4px' }}>Vận chuyển & Trả hàng</span>} key="3">
              <Title level={5} style={{ fontWeight: 600, marginBottom: '10px' }}>Chính sách Vận chuyển và Đổi trả</Title>
              <Paragraph strong style={{ color: '#434343', fontSize: '15px' }}>1. Vận chuyển:</Paragraph>
              <ul style={{ paddingLeft: '20px', color: '#434343', lineHeight: 1.75, fontSize: '15px' }}>
                <li>Miễn phí vận chuyển toàn quốc cho đơn hàng từ 500.000đ.</li>
                <li>Phí vận chuyển 30.000đ cho đơn hàng dưới 500.000đ.</li>
                <li>Thời gian giao hàng dự kiến: Nội thành (1-2 ngày), Ngoại thành (3-5 ngày).</li>
              </ul>
              <Paragraph strong style={{ color: '#434343', fontSize: '15px', marginTop: '16px' }}>2. Đổi trả:</Paragraph>
              <ul style={{ paddingLeft: '20px', color: '#434343', lineHeight: 1.75, fontSize: '15px', marginBottom: 0 }}>
                <li>Hỗ trợ đổi sản phẩm trong vòng 7 ngày kể từ ngày nhận hàng.</li>
                <li>Sản phẩm đổi trả phải còn nguyên tem mác, chưa qua sử dụng.</li>
                <li>Áp dụng cho các trường hợp: lỗi từ nhà sản xuất, giao sai sản phẩm, sai kích thước (do lỗi của cửa hàng).</li>
              </ul>
            </TabPane>
          </Tabs>
        </Col>
      </Row>
    </div>
  );
};

export default ProductDetailPage;