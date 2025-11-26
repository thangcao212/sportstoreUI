import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Row, Col, Typography, Button, Image, message, Space, Radio, Spin, InputNumber, Breadcrumb, Tabs, Divider, Tooltip, Alert,
  Rate, Upload, Form, Input, Card, Avatar, Collapse, Modal, Pagination, Empty
} from 'antd';
import { HeartOutlined, HeartFilled, ShoppingOutlined, CarOutlined, MinusOutlined, PlusOutlined, InfoCircleOutlined, StarFilled, UserOutlined, CameraOutlined, SendOutlined, MessageOutlined } from '@ant-design/icons';
import productService from '../api/productService';
import cartService from '../api/cartService';
import reviewService from '../api/reviewService';
import useAuth from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import wishlistService from '../api/wishlistService';

const { Title, Text, Paragraph } = Typography;
const { TabPane } = Tabs;
const { Panel } = Collapse;
const { TextArea } = Input;
const { Dragger } = Upload;

const ProductDetailPage = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [previewImage, setPreviewImage] = useState('');
  const [quantityError, setQuantityError] = useState('');
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewPage, setReviewPage] = useState(0);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [form] = Form.useForm();
  const { isAuthenticated, setIntendedPath } = useAuth();
  const navigate = useNavigate();
  
  // Thêm state để theo dõi wishlist status
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (product?.id && isAuthenticated) {
      checkWishlistStatus();
    }
  }, [product?.id, isAuthenticated]);

  useEffect(() => {
    if (product?.id) {
      fetchReviews(0);
    }
  }, [product?.id]);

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

  // Hàm kiểm tra sản phẩm có trong wishlist không
  const checkWishlistStatus = async () => {
    if (!isAuthenticated) return;
    
    try {
      setWishlistLoading(true);
      const res = await wishlistService.getMyWishlist();
      const wishlistItems = res?.data?.items || res?.items || [];
      const productInWishlist = wishlistItems.some(item => item.productId === product?.id);
      setIsInWishlist(productInWishlist);
    } catch (err) {
      console.error('Error checking wishlist status:', err);
    } finally {
      setWishlistLoading(false);
    }
  };

  const fetchReviews = async (page = 0, size = 10) => {
    setReviewsLoading(true);
    try {
      const apiRes = await reviewService.getReviewsByProduct(id, page, size);
      setReviews(apiRes.data || []);
      setReviewTotal(apiRes.totalElements || 0);
    } catch (err) {
      message.error('Không thể tải đánh giá sản phẩm.');
      setReviews([]);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handleReviewPageChange = (page) => {
    setReviewPage(page - 1);
    fetchReviews(page - 1);
  };

  const handleSubmitReview = async (values) => {
    if (!isAuthenticated) {
      message.warning('Vui lòng đăng nhập để đánh giá sản phẩm.');
      navigate('/login');
      return;
    }

    try {
      const reviewData = {
        productId: product.id,
        rating: values.rating,
        comment: values.comment,
      };
      const imageFiles = values.images?.map(file => file.originFileObj).filter(Boolean) || [];
      await reviewService.createReview(reviewData, imageFiles);
      message.success('Đánh giá của bạn đã được gửi thành công!');
      form.resetFields();
      setShowReviewForm(false);
      fetchReviews(0);
      // Refresh product data to update averageRating and reviewCount
      fetchProduct();
    } catch (err) {
      message.error(err.message || 'Lỗi khi gửi đánh giá.');
    }
  };

  const renderReviewItem = (reviewItem) => {
    const { review, replies } = reviewItem;
    return (
      <Card key={review.id} style={{ marginBottom: '16px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '12px' }}>
            <Avatar icon={<UserOutlined />} style={{ background: '#E0CDB6', marginRight: '12px' }} />
            <div style={{ flex: 1 }}>
              <Text strong style={{ color: '#1a1a1a', display: 'block' }}>{review.userName}</Text>
              <Space style={{ marginBottom: '8px' }}>
                <Rate disabled defaultValue={review.rating} style={{ fontSize: '14px' }} />
                <Text type="secondary" style={{ fontSize: '12px' }}>
                  {new Date(review.createdAt).toLocaleDateString('vi-VN')}
                </Text>
              </Space>
            </div>
          </div>
          <Paragraph style={{ marginBottom: '12px', color: '#434343' }}>{review.comment}</Paragraph>
          {review.imageUrls && review.imageUrls.length > 0 && (
            <Space wrap style={{ marginBottom: '12px' }}>
              {review.imageUrls.map((url, idx) => (
                <Image
                  key={idx}
                  src={url}
                  width={80}
                  style={{ borderRadius: '4px' }}
                  preview={{ mask: <CameraOutlined style={{ color: 'white', fontSize: '16px' }} /> }}
                />
              ))}
            </Space>
          )}
          {replies && replies.length > 0 && (
            <Collapse ghost style={{ background: '#f8f9fa', marginTop: '12px' }}>
              <Panel header={<Space><MessageOutlined /><Text>Phản hồi từ cửa hàng</Text></Space>} key="replies">
                {replies.map((reply) => (
                  <div key={reply.id} style={{ marginBottom: '12px', padding: '8px', background: '#fff', borderRadius: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: '4px' }}>
                      <Avatar icon={<UserOutlined />} style={{ background: '#E0CDB6', marginRight: '8px' }} />
                      <div style={{ flex: 1 }}>
                        <Text strong style={{ color: '#E0CDB6', display: 'block' }}>Cửa hàng</Text>
                      </div>
                    </div>
                    <Paragraph style={{ marginBottom: '4px', color: '#666' }}>{reply.content}</Paragraph>
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                      {new Date(reply.createdAt).toLocaleDateString('vi-VN')}
                    </Text>
                  </div>
                ))}
              </Panel>
            </Collapse>
          )}
        </div>
      </Card>
    );
  };

  const getSelectedStock = () => {
    return product.sizes?.find((s) => s.size === selectedSize)?.stockQuantity || 0;
  };

  const handleWishlistToggle = async () => {
    if (!isAuthenticated) {
      const currentPath = window.location.pathname + window.location.search;
      console.log('Saving intendedPath:', currentPath);
      setIntendedPath(currentPath);
      localStorage.setItem('intendedPath', currentPath);
      message.warning('Vui lòng đăng nhập để thêm sản phẩm vào danh sách yêu thích.');
      navigate('/login');
      return;
    }

    try {
      setWishlistLoading(true);
      if (isInWishlist) {
        // Xóa khỏi wishlist
        await wishlistService.removeFromWishlist(product.id);
        setIsInWishlist(false);
        message.success('Đã xóa sản phẩm khỏi danh sách yêu thích.');
      } else {
        // Thêm vào wishlist
        await wishlistService.addToWishlist(product.id);
        setIsInWishlist(true);
        message.success('Sản phẩm đã được thêm vào danh sách yêu thích.');
      }
    } catch (err) {
      message.error(err.message || 'Có lỗi xảy ra khi thao tác với danh sách yêu thích.');
    } finally {
      setWishlistLoading(false);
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

    const selectedStock = getSelectedStock();
    if (quantity <= 0) {
      setQuantityError('Số lượng sản phẩm phải lớn hơn 0.');
      return;
    }
    if (quantity > selectedStock) {
      setQuantityError(`Không đủ hàng! Tối đa cho size ${selectedSize} chỉ có ${selectedStock} sản phẩm.`);
      return;
    }

    try {
      await cartService.addToCart(product.id, quantity, selectedSize);
      message.success(`Đã thêm ${quantity} sản phẩm "${product.name}" (Size: ${selectedSize}) vào giỏ hàng!`);
      setQuantity(1);
      setSelectedSize('');
      setQuantityError('');
    } catch (err) {
      message.error(err.message || 'Lỗi khi thêm sản phẩm vào giỏ hàng.');
    }
  };

  const handleQuantityChange = (type) => {
    const selectedStock = getSelectedStock();
    let newQuantity = quantity;
    if (type === 'increase') {
      newQuantity = quantity + 1;
      if (newQuantity > selectedStock) {
        setQuantityError(`Không đủ hàng! Tối đa cho size ${selectedSize} chỉ có ${selectedStock} sản phẩm.`);
        return;
      }
    } else if (type === 'decrease') {
      newQuantity = quantity - 1;
      if (newQuantity < 1) {
        newQuantity = 1;
      }
    }
    setQuantity(newQuantity);
    setQuantityError('');
  };

  const handleInputQuantityChange = (value) => {
    const newValue = value || 1;
    setQuantity(newValue);
    const selectedStock = getSelectedStock();
    if (newValue > selectedStock) {
      setQuantityError(`Không đủ hàng! Tối đa cho size ${selectedSize} chỉ có ${selectedStock} sản phẩm.`);
    } else {
      setQuantityError('');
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

  const currentSelectedSizeStock = getSelectedStock();
  
  // FIXED: Sử dụng averageRating và reviewCount từ API product data
  const averageRating = product.averageRating || 0;
  const reviewCount = product.reviewCount || 0;

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px 16px', backgroundColor: '#fafafa', minHeight: '100vh' }}>
      <Breadcrumb style={{ marginBottom: '20px', fontSize: '13px', backgroundColor: '#fff', padding: '12px 16px', borderRadius: '6px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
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
              <Tooltip key={img.id || index} title={`Xem ảnh ${index + 1}`}>
                <div
                  style={{
                    border: previewImage === img.imageUrl ? '2px solid #E0CDB6' : '1px solid #e8e8e8',
                    borderRadius: '6px',
                    padding: '2px',
                    cursor: 'pointer',
                    background: '#ffffff',
                    transition: 'all 0.3s ease-in-out',
                    boxShadow: previewImage === img.imageUrl ? '0 2px 8px rgba(224, 205, 182, 0.3)' : 'none',
                  }}
                  onClick={() => setPreviewImage(img.imageUrl)}
                >
                  <Image
                    src={img.imageUrl}
                    alt={`Ảnh nhỏ ${index + 1} của ${product.name}`}
                    preview={false}
                    style={{ width: '100%', display: 'block', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: '4px' }}
                  />
                </div>
              </Tooltip>
            ))}
          </Space>
        </Col>

        {/* --- Cột Ảnh Chính --- */}
        <Col xs={24} sm={24} md={10} lg={11}>
          <div style={{ border: '1px solid #f0f0f0', borderRadius: '8px', background: '#ffffff', padding: '8px', position: 'relative', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <Image
              src={previewImage}
              alt={`Ảnh chính của ${product.name}`}
              style={{
                width: '100%',
                height: 'auto',
                maxHeight: '600px',
                objectFit: 'contain',
                display: 'block',
                borderRadius: '6px',
              }}
              preview={{
                mask: <div style={{ background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', fontSize: '16px', borderRadius: '6px' }}>Zoom ảnh lớn</div>
              }}
            />
          </div>
        </Col>

        {/* --- Cột Thông tin Sản phẩm --- */}
        <Col xs={24} sm={24} md={11} lg={11}>
          <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            {product.categoryName && (
              <Text style={{ fontSize: '13px', color: '#8c8c8c', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '8px' }}>
                {product.categoryName}
              </Text>
            )}
            <Title level={2} style={{ marginTop: 0, marginBottom: '12px', fontWeight: 700, fontSize: '28px', lineHeight: '1.2', color: '#1a1a1a' }}>
              {product.name}
            </Title>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
              <Text style={{ fontSize: '28px', fontWeight: 'bold', color: '#d32f2f', marginRight: '8px' }}>
                {product.price?.toLocaleString('vi-VN')} đ
              </Text>
              <Text style={{ fontSize: '14px', color: '#8c8c8c', textDecoration: 'line-through' }}>(Giá gốc: {((product.price * 1.1) || product.price)?.toLocaleString('vi-VN')} đ)</Text>
            </div>

            {/* FIXED: Hiển thị averageRating và reviewCount từ API */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px', padding: '12px', backgroundColor: '#f8f9fa', borderRadius: '6px' }}>
              <Rate disabled value={averageRating} style={{ fontSize: '16px', color: '#E0CDB6' }} />
              <Text style={{ marginLeft: '8px', fontSize: '16px', fontWeight: 500, color: '#1a1a1a' }}>
                {averageRating.toFixed(1)} ({reviewCount} đánh giá)
              </Text>
            </div>

            {product.sizes && product.sizes.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <Space>
                    <Text strong style={{ fontSize: '16px', color: '#1a1a1a' }}>Kích thước:</Text>
                    {selectedSize && <Text strong style={{ color: '#E0CDB6', fontSize: '16px' }}>{selectedSize}</Text>}
                  </Space>
                  <Tooltip title="Hướng dẫn chọn size">
                    <a href="#size-guide" style={{ fontSize: '14px', color: '#8c8c8c', textDecoration: 'none' }}>
                      <InfoCircleOutlined style={{ color: '#8c8c8c' }} />
                    </a>
                  </Tooltip>
                </div>
                <Radio.Group
                  value={selectedSize}
                  onChange={(e) => {
                    setSelectedSize(e.target.value);
                    setQuantity(1);
                    setQuantityError('');
                  }}
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}
                >
                  {product.sizes.map((s) => (
                    <Radio.Button
                      key={s.id || s.size}
                      value={s.size}
                      disabled={s.stockQuantity <= 0}
                      style={{
                        minWidth: '52px',
                        height: '40px',
                        lineHeight: '38px',
                        padding: '0 12px',
                        textAlign: 'center',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: 500,
                        background: selectedSize === s.size ? '#E0CDB6' : (s.stockQuantity <= 0 ? '#f5f5f5' : '#fff'),
                        color: selectedSize === s.size ? '#3D332A' : (s.stockQuantity <= 0 ? '#bfbfbf' : '#262626'),
                        border: selectedSize === s.size ? '1px solid #E0CDB6' : '1px solid #d9d9d9',
                        boxShadow: selectedSize === s.size ? '0 2px 4px rgba(224, 205, 182, 0.2)' : 'none',
                        transition: 'all 0.2s ease-in-out',
                      }}
                    >
                      {s.size}
                    </Radio.Button>
                  ))}
                </Radio.Group>
                {selectedSize && currentSelectedSizeStock <= 0 && (
                  <Text type="danger" style={{ display: 'block', marginTop: '12px', fontSize: '14px', fontWeight: 500 }}>
                    Size {selectedSize} tạm hết hàng. Vui lòng chọn size khác.
                  </Text>
                )}
              </div>
            )}

            {selectedSize && currentSelectedSizeStock > 0 && (
              <div style={{ marginBottom: '28px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '6px', border: '1px solid #e9ecef' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <Text strong style={{ fontSize: '16px', color: '#1a1a1a' }}>Số lượng:</Text>
                  <Text style={{ fontSize: '14px', color: '#666' }}>
                    Còn {currentSelectedSizeStock} sản phẩm
                  </Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Button
                    icon={<MinusOutlined />}
                    size="small"
                    onClick={() => handleQuantityChange('decrease')}
                    style={{ borderRadius: '50%', width: '32px', height: '32px', border: '1px solid #d9d9d9' }}
                  />
                  <InputNumber
                    min={1}
                    value={quantity}
                    onChange={handleInputQuantityChange}
                    style={{ width: '80px', textAlign: 'center', borderRadius: '4px' }}
                    controls={false}
                  />
                  <Button
                    icon={<PlusOutlined />}
                    size="small"
                    onClick={() => handleQuantityChange('increase')}
                    style={{ borderRadius: '50%', width: '32px', height: '32px', border: '1px solid #d9d9d9' }}
                  />
                </div>
              </div>
            )}

            <Space direction="vertical" style={{ width: '100%', marginBottom: '20px' }}>
              {quantityError && (
                <Alert
                  message={quantityError}
                  type="error"
                  showIcon
                  style={{ marginBottom: '12px', borderRadius: '6px', fontSize: '14px' }}
                />
              )}
              <Button
                size="large"
                block
                icon={<ShoppingOutlined />}
                onClick={handleAddToCart}
                disabled={!selectedSize || quantity <= 0 || currentSelectedSizeStock === 0 || !!quantityError}
                style={{
                  height: '56px',
                  fontWeight: 'bold',
                  fontSize: '16px',
                  background: 'linear-gradient(135deg, #E0CDB6 0%, #D4BFA8 100%)',
                  borderColor: '#E0CDB6',
                  color: '#3D332A',
                  borderRadius: '8px',
                  textTransform: 'none',
                  letterSpacing: '0.5px',
                  boxShadow: '0 4px 12px rgba(224, 205, 182, 0.3)',
                  transition: 'all 0.3s ease-in-out',
                }}
                onMouseEnter={(e) => e.target.style.transform = 'translateY(-1px)'}
                onMouseLeave={(e) => e.target.style.transform = 'translateY(0)'}
              >
                Thêm vào giỏ hàng
              </Button>
              
              {/* Nút Wishlist với trạng thái động */}
              <Button
                size="large"
                block
                icon={isInWishlist ? <HeartFilled /> : <HeartOutlined />}
                loading={wishlistLoading}
                style={{
                  height: '56px',
                  fontWeight: '600',
                  fontSize: '16px',
                  color: isInWishlist ? '#eb2f96' : '#262626',
                  borderColor: isInWishlist ? '#eb2f96' : '#d9d9d9',
                  background: isInWishlist ? '#fff0f6' : '#fff',
                  borderRadius: '8px',
                  textTransform: 'none',
                  letterSpacing: '0.5px',
                  boxShadow: isInWishlist ? '0 2px 8px rgba(235, 47, 150, 0.1)' : '0 2px 8px rgba(0,0,0,0.05)',
                  transition: 'all 0.3s ease-in-out',
                }}
                onClick={handleWishlistToggle}
                onMouseEnter={(e) => {
                  if (isInWishlist) {
                    e.target.style.background = '#ffebf3';
                  } else {
                    e.target.style.background = '#f5f5f5';
                  }
                }}
                onMouseLeave={(e) => {
                  if (isInWishlist) {
                    e.target.style.background = '#fff0f6';
                  } else {
                    e.target.style.background = '#fff';
                  }
                }}
              >
                {isInWishlist ? 'Đã thêm vào yêu thích' : 'Thêm vào yêu thích'}
              </Button>
            </Space>

            <Divider style={{ margin: '24px 0' }} />
            <Space align="start" style={{ width: '100%' }}>
              <CarOutlined style={{ fontSize: '20px', color: '#E0CDB6', marginRight: '12px' }} />
              <div>
                <Text strong style={{ display: 'block', fontSize: '16px', color: '#1a1a1a' }}>Giao hàng nhanh chóng</Text>
                <Text style={{ fontSize: '14px', color: '#666' }}>Miễn phí giao hàng toàn quốc cho đơn hàng trên 500.000đ. Giao nội thành trong 1-2 ngày.</Text>
              </div>
            </Space>
          </div>
        </Col>
      </Row>

      {/* --- Phần Tabs Chi tiết Sản phẩm --- */}
      <Row style={{ marginTop: '40px' }}>
        <Col span={24}>
          <div style={{ backgroundColor: '#fff', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
            <Tabs
              defaultActiveKey="1"
              tabBarGutter={32}
              tabBarStyle={{ padding: '0 24px', margin: 0 }}
              renderTabBar={(props, DefaultTabBar) => (
                <DefaultTabBar {...props} style={{ marginBottom: 0 }} />
              )}
              style={{ padding: '0 24px' }}
            >
              <TabPane tab={<span style={{ fontSize: '16px', fontWeight: 600, padding: '12px 8px' }}>Chi tiết sản phẩm</span>} key="1">
                <div style={{ padding: '32px 0' }}>
                  <Row gutter={[{ xs: 16, md: 32 }, 16]}>
                    <Col xs={24} md={product.images && product.images.length > 1 ? 16 : 24}>
                      <Title level={4} style={{ fontWeight: 700, marginBottom: '16px', color: '#1a1a1a' }}>Thông tin về {product.name}</Title>
                      <Paragraph style={{ color: '#434343', lineHeight: 1.8, fontSize: '16px' }}>
                        {product.description || 'Hiện chưa có mô tả chi tiết cho sản phẩm này. Chúng tôi sẽ cập nhật sớm nhất.'}
                      </Paragraph>
                      {product.description && (
                        <>
                          <Text strong style={{ display: 'block', marginTop: '24px', marginBottom: '12px', fontSize: '16px', color: '#1a1a1a' }}>Điểm nổi bật:</Text>
                          <ul style={{ paddingLeft: '24px', color: '#434343', lineHeight: 1.8, fontSize: '16px', marginBottom: 0 }}>
                            <li style={{ marginBottom: '8px' }}>Chất liệu: Vải {product.categoryName || 'cao cấp'}, thấm hút mồ hôi tốt.</li>
                            <li style={{ marginBottom: '8px' }}>Kiểu dáng: {product.name} form chuẩn, tôn dáng tự nhiên.</li>
                            <li style={{ marginBottom: '8px' }}>Công nghệ: In chuyển nhiệt bền màu, sắc nét lâu dài.</li>
                            <li>Xuất xứ: Việt Nam, chất lượng đảm bảo.</li>
                          </ul>
                        </>
                      )}
                    </Col>
                    {product.images && product.images.length > 1 && (
                      <Col xs={24} md={8} style={{ marginTop: '20px' }}>
                        <Image
                          src={product.images[1]?.imageUrl || product.images[0]?.imageUrl}
                          alt={`Hình ảnh bổ sung cho ${product.name}`}
                          style={{ width: '100%', borderRadius: '6px', border: '1px solid #f0f0f0' }}
                        />
                      </Col>
                    )}
                  </Row>
                </div>
              </TabPane>

              {/* FIXED: Tab đánh giá sử dụng reviewCount từ API */}
              <TabPane tab={<span style={{ fontSize: '16px', fontWeight: 600, padding: '12px 8px' }}>Đánh giá ({reviewCount})</span>} key="2">
                <div style={{ padding: '32px 0' }}>
                  {isAuthenticated && (
                    <div style={{ marginBottom: '24px', padding: '16px', backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px dashed #E0CDB6' }}>
                      <Button
                        type="primary"
                        onClick={() => setShowReviewForm(true)}
                        icon={<StarFilled />}
                        style={{ background: '#E0CDB6', borderColor: '#E0CDB6', color: '#3D332A' }}
                      >
                        Viết đánh giá của bạn
                      </Button>
                    </div>
                  )}
                  {reviewsLoading ? (
                    <Spin style={{ display: 'block', margin: '50px auto' }} tip="Đang tải đánh giá..." />
                  ) : reviews.length > 0 ? (
                    <>
                      <div style={{ marginBottom: '24px' }}>
                        {reviews.map(renderReviewItem)}
                      </div>
                      <div style={{ textAlign: 'center', padding: '24px 0' }}>
                        <Pagination
                          current={reviewPage + 1}
                          total={reviewTotal}
                          pageSize={10}
                          onChange={handleReviewPageChange}
                          showSizeChanger={false}
                        />
                      </div>
                    </>
                  ) : (
                    <Empty
                      description={
                        <Space direction="vertical" style={{ textAlign: 'center' }}>
                          <Text>Chưa có đánh giá nào cho sản phẩm này.</Text>
                          {isAuthenticated && <Button onClick={() => setShowReviewForm(true)}>Viết đánh giá đầu tiên</Button>}
                        </Space>
                      }
                    />
                  )}
                </div>
              </TabPane>

              <TabPane tab={<span style={{ fontSize: '16px', fontWeight: 600, padding: '12px 8px' }}>Kích thước & Vừa vặn</span>} key="3">
                <div style={{ padding: '32px 0' }}>
                  <Title level={4} style={{ fontWeight: 700, marginBottom: '16px', color: '#1a1a1a' }}>Hướng dẫn chọn Kích thước</Title>
                  <Paragraph style={{ color: '#434343', lineHeight: 1.8, fontSize: '16px' }}>
                    Để chọn được kích thước phù hợp nhất, bạn vui lòng tham khảo bảng thông số dưới đây hoặc liên hệ với bộ phận CSKH của chúng tôi để được tư vấn chi tiết.
                    Các thông số có thể có sai số nhỏ (1-2cm).
                  </Paragraph>
                  <Paragraph style={{ color: '#434343', fontSize: '16px', marginTop: '12px' }}>Ví dụ: Size L phù hợp với người cao 1m70 - 1m75, nặng 65-75kg.</Paragraph>
                </div>
              </TabPane>
              <TabPane tab={<span style={{ fontSize: '16px', fontWeight: 600, padding: '12px 8px' }}>Vận chuyển & Trả hàng</span>} key="4">
                <div style={{ padding: '32px 0' }}>
                  <Title level={4} style={{ fontWeight: 700, marginBottom: '16px', color: '#1a1a1a' }}>Chính sách Vận chuyển và Đổi trả</Title>
                  <Paragraph strong style={{ color: '#1a1a1a', fontSize: '16px' }}>1. Vận chuyển:</Paragraph>
                  <ul style={{ paddingLeft: '24px', color: '#434343', lineHeight: 1.8, fontSize: '16px' }}>
                    <li style={{ marginBottom: '8px' }}>Miễn phí vận chuyển toàn quốc cho đơn hàng từ 500.000đ.</li>
                    <li style={{ marginBottom: '8px' }}>Phí vận chuyển 30.000đ cho đơn hàng dưới 500.000đ.</li>
                    <li>Thời gian giao hàng dự kiến: Nội thành (1-2 ngày), Ngoại thành (3-5 ngày).</li>
                  </ul>
                  <Paragraph strong style={{ color: '#1a1a1a', fontSize: '16px', marginTop: '20px' }}>2. Đổi trả:</Paragraph>
                  <ul style={{ paddingLeft: '24px', color: '#434343', lineHeight: 1.8, fontSize: '16px', marginBottom: 0 }}>
                    <li style={{ marginBottom: '8px' }}>Hỗ trợ đổi sản phẩm trong vòng 7 ngày kể từ ngày nhận hàng.</li>
                    <li style={{ marginBottom: '8px' }}>Sản phẩm đổi trả phải còn nguyên tem mác, chưa qua sử dụng.</li>
                    <li>Áp dụng cho các trường hợp: lỗi từ nhà sản xuất, giao sai sản phẩm, sai kích thước (do lỗi của cửa hàng).</li>
                  </ul>
                </div>
              </TabPane>
            </Tabs>
          </div>
        </Col>
      </Row>

      {/* Review Modal/Form */}
      <Modal
        title="Viết đánh giá cho sản phẩm"
        open={showReviewForm}
        onCancel={() => setShowReviewForm(false)}
        footer={null}
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmitReview}>
          <Form.Item
            name="rating"
            label="Điểm đánh giá của bạn"
            rules={[{ required: true, message: 'Vui lòng chọn điểm đánh giá!' }]}
          >
            <Rate allowHalf defaultValue={5} style={{ fontSize: '20px' }} />
          </Form.Item>
          <Form.Item name="comment" label="Nhận xét" rules={[{ required: true, message: 'Vui lòng viết nhận xét!' }]}>
            <TextArea rows={4} placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm..." maxLength={500} />
          </Form.Item>
          <Form.Item 
            name="images" 
            label="Hình ảnh (tùy chọn)"
            valuePropName="fileList"
            getValueFromEvent={(e) => {
              if (Array.isArray(e)) {
                return e;
              }
              return e && e.fileList;
            }}
          >
            <Dragger multiple listType="picture" beforeUpload={() => false}>
              <p className="ant-upload-drag-icon"><CameraOutlined /></p>
              <p className="ant-upload-text">Nhấp hoặc kéo thả để tải ảnh lên</p>
              <p className="ant-upload-hint">Hỗ trợ nhiều ảnh, định dạng JPG/PNG, tối đa 5MB/ảnh</p>
            </Dragger>
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }}>
            <Button
              type="primary"
              htmlType="submit"
              icon={<SendOutlined />}
              block
              style={{ background: '#E0CDB6', borderColor: '#E0CDB6', color: '#3D332A' }}
            >
              Gửi đánh giá
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ProductDetailPage;