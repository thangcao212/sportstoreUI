import React, { useEffect, useState } from 'react';
import {
  Row, Col, Typography, Table, Button, Space, Form, Input, Select, DatePicker, Card, Modal, Pagination,
  Spin, Empty, Alert, Tag, Avatar, Rate, Descriptions, Collapse, InputNumber, message, Image, Badge
} from 'antd';
import { SearchOutlined, EyeOutlined,ClockCircleOutlined,CheckCircleFilled, EyeInvisibleOutlined,EditOutlined, DeleteOutlined, MessageOutlined, StarFilled, UserOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import reviewService from '../../api/reviewService';
import productService from '../../api/productService';
import useAuth from '../../hooks/useAuth';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { Panel } = Collapse;

const AdminReviewListPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [total, setTotal] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [detailedReview, setDetailedReview] = useState(null); // NEW: For full details with replies
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false); // NEW: Loading for detail fetch
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchStats();
    fetchReviews();
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await productService.getAllProducts();
      setProducts(res || []);
    } catch (err) {
      message.error('Lỗi tải danh sách sản phẩm');
    }
  };

  const fetchStats = async () => {
    try {
      const apiRes = await reviewService.getReviewStats();
      setStats(apiRes);
    } catch (err) {
      message.error('Không thể tải thống kê.');
    }
  };

  const fetchReviews = async (page = 0, size = 10, filters = {}) => {
    setLoading(true);
    try {
      const apiRes = await reviewService.getAllReviews(page, size, filters);
      setReviews(apiRes.data || []);
      setTotal(apiRes.totalElements || 0);
      setCurrentPage(page);
      setPageSize(size);
    } catch (err) {
      message.error('Không thể tải danh sách đánh giá.');
    } finally {
      setLoading(false);
    }
  };

const handleSearch = (values) => {
  const ratingFilter = values.ratingFilter; // e.g., "4+", "5", etc.
  let minRating, maxRating;
  if (ratingFilter === '5') {
    minRating = 5; maxRating = 5;
  } else if (ratingFilter === '4+') {
    minRating = 4; maxRating = 5;
  } else if (ratingFilter === '3+') {
    minRating = 3; maxRating = 5;
  } else if (ratingFilter === '2+') {
    minRating = 2; maxRating = 5;
  } else if (ratingFilter === '1+') {
    minRating = 1; maxRating = 5;
  }

  const filters = {
    search: values.search || undefined,
    status: values.status || undefined,
    productId: values.productId || undefined,
    minRating: minRating || undefined,
    maxRating: maxRating || undefined,
    startDate: values.dateRange?.[0]?.format('YYYY-MM-DD') || undefined,
    endDate: values.dateRange?.[1]?.format('YYYY-MM-DD') || undefined,
  };
  fetchReviews(0, pageSize, filters);
};

  const handlePageChange = (page, size) => {
    fetchReviews(page - 1, size, form.getFieldsValue(true));
  };

  const handleReset = () => {
    form.resetFields();
    fetchReviews();
  };

  const handleViewDetail = async (record) => {
    setSelectedReview(record);
    setDetailLoading(true);
    try {
      const apiRes = await reviewService.getDetailedReview(record.id);
      setDetailedReview(apiRes);
    } catch (err) {
      message.error('Không thể tải chi tiết đánh giá.');
      setDetailedReview(null);
    } finally {
      setDetailLoading(false);
      setShowDetailModal(true);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    setUpdatingStatus(id);
    try {
      await reviewService.updateReviewStatus(id, status);
      message.success(`Cập nhật trạng thái thành công.`);
      fetchReviews(currentPage, pageSize, form.getFieldsValue(true));
    } catch (err) {
      message.error('Lỗi cập nhật trạng thái.');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleReply = async (id) => {
    setUpdatingStatus(id);
    try {
      await reviewService.replyToReview(id, replyContent);
      message.success('Phản hồi thành công.');
      setReplyContent('');
      setShowReplyModal(false);
      fetchReviews(currentPage, pageSize, form.getFieldsValue(true));
    } catch (err) {
      message.error('Lỗi gửi phản hồi.');
    } finally {
      setUpdatingStatus(null);
    }
  };

  const handleSoftDelete = async (id) => {
    Modal.confirm({
      title: 'Xác nhận ẩn đánh giá?',
      content: 'Đánh giá sẽ được ẩn khỏi hiển thị công khai.',
      onOk: async () => {
        setUpdatingStatus(id);
        try {
          await reviewService.softDeleteReview(id);
          message.success('Ẩn đánh giá thành công.');
          fetchReviews(currentPage, pageSize, form.getFieldsValue(true));
        } catch (err) {
          message.error('Lỗi ẩn đánh giá.');
        } finally {
          setUpdatingStatus(null);
        }
      },
    });
  };

  const columns = [
    {
      title: 'Người dùng',
      dataIndex: 'userName',
      key: 'userName',
      width: 150,
      render: (text, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} size="small" />
          <Text strong style={{ fontSize: '14px' }}>{text}</Text>
        </Space>
      ),
    },
    {
      title: 'Sản phẩm',
      dataIndex: 'productName',
      key: 'productName',
      width: 200,
      ellipsis: true,
    },
    {
      title: 'Điểm đánh giá',
      dataIndex: 'rating',
      key: 'rating',
      width: 120,
      render: (rating) => (
        <Space>
          <Rate disabled value={rating} style={{ fontSize: '12px' }} />
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {rating}/5
          </Text>
        </Space>
      ),
    },
    {
      title: 'Nhận xét',
      dataIndex: 'comment',
      key: 'comment',
      width: 250,
      ellipsis: true,
      render: (text) => <Paragraph ellipsis={{ rows: 2, expandable: false }}>{text}</Paragraph>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (status) => (
        <Badge
          status={
            status === 'APPROVED' ? 'success' :
            status === 'PENDING' ? 'warning' : 'error'
          }
          text={
            <Tag color={
              status === 'APPROVED' ? 'green' :
              status === 'PENDING' ? 'orange' : 'red'
            }>
              {status}
            </Tag>
          }
        />
      ),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 120,
      render: (date) => <Text type="secondary">{new Date(date).toLocaleDateString('vi-VN')}</Text>,
    },
    {
      title: 'Hành động',
      key: 'actions',
      width: 200,
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EyeOutlined />}
            onClick={() => handleViewDetail(record)}
            size="small"
            title="Chi tiết"
          />
          <Select
            value={record.status}
            onChange={(value) => handleUpdateStatus(record.id, value)}
            style={{ width: 90 }}
            size="small"
            loading={updatingStatus === record.id}
            disabled={updatingStatus === record.id}
          >
            <Option value="APPROVED">Duyệt</Option>
            <Option value="PENDING">Chờ</Option>
            <Option value="HIDDEN">Ẩn</Option>
          </Select>
          <Button
            type="text"
            icon={<MessageOutlined />}
            onClick={() => {
              setSelectedReview(record);
              setShowReplyModal(true);
            }}
            size="small"
            disabled={record.status === 'HIDDEN'}
            title="Phản hồi"
          />
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleSoftDelete(record.id)}
            size="small"
            title="Ẩn"
          />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: '24px', backgroundColor: '#f0f2f5', minHeight: '100vh' }}>
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={24}>
          <Space align="center" style={{ width: '100%', justifyContent: 'space-between' }}>
            <Space>
              <Title level={2} style={{ margin: 0, color: '#262626' }}>Quản lý Đánh giá</Title>
              <ReloadOutlined onClick={() => fetchReviews()} style={{ cursor: 'pointer', fontSize: '18px', color: '#8c8c8c' }} title="Làm mới" />
            </Space>
            <Text type="secondary">Tổng: {total} đánh giá</Text>
          </Space>
        </Col>
      </Row>

      {/* Stats Section - Enhanced with Icons and Colors */}
      {stats && (
        <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Card 
              hoverable 
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
              bodyStyle={{ padding: '16px' }}
            >
              <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
                <StarFilled style={{ fontSize: '24px', color: '#faad14' }} />
                <Title level={4} style={{ margin: '8px 0 0 0', color: '#262626' }}>{stats.totalReviews}</Title>
                <Text type="secondary" style={{ fontSize: '12px' }}>Tổng số</Text>
              </Space>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Card 
              hoverable 
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
              bodyStyle={{ padding: '16px' }}
            >
              <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
                <ClockCircleOutlined style={{ fontSize: '24px', color: '#faad14' }} />
                <Title level={4} style={{ margin: '8px 0 0 0', color: '#faad14' }}>{stats.pendingReviews}</Title>
                <Text type="secondary" style={{ fontSize: '12px' }}>Chờ duyệt</Text>
              </Space>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Card 
              hoverable 
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
              bodyStyle={{ padding: '16px' }}
            >
              <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
                <CheckCircleFilled style={{ fontSize: '24px', color: '#52c41a' }} />
                <Title level={4} style={{ margin: '8px 0 0 0', color: '#52c41a' }}>{stats.approvedReviews}</Title>
                <Text type="secondary" style={{ fontSize: '12px' }}>Đã duyệt</Text>
              </Space>
            </Card>
          </Col>
          <Col xs={24} sm={12} md={6} lg={6}>
            <Card 
              hoverable 
              style={{ borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
              bodyStyle={{ padding: '16px' }}
            >
              <Space direction="vertical" style={{ width: '100%', textAlign: 'center' }}>
                <EyeInvisibleOutlined style={{ fontSize: '24px', color: '#ff4d4f' }} />
                <Title level={4} style={{ margin: '8px 0 0 0', color: '#ff4d4f' }}>{stats.hiddenReviews}</Title>
                <Text type="secondary" style={{ fontSize: '12px' }}>Đã ẩn</Text>
              </Space>
            </Card>
          </Col>
          <Col span={24}>
            <Card style={{ borderRadius: '12px', marginTop: '16px' }}>
              <Row align="middle" justify="center">
                <Col>
                  <Space>
                    <Text strong style={{ fontSize: '16px' }}>Điểm trung bình: </Text>
                    <Rate disabled value={stats.averageRating} style={{ fontSize: '16px' }} />
                    <Text strong style={{ color: '#262626', marginLeft: '8px' }}>{stats.averageRating.toFixed(1)}/5</Text>
                  </Space>
                </Col>
              </Row>
            </Card>
          </Col>
        </Row>
      )}

      {/* Filter Form - Enhanced Layout */}
      <Row gutter={16} style={{ marginBottom: '24px' }}>
        <Col span={24}>
          <Card 
            title={
              <Space>
                <SearchOutlined style={{ color: '#8c8c8c' }} />
                <Text strong>Bộ lọc & Tìm kiếm</Text>
              </Space>
            } 
            style={{ borderRadius: '12px' }}
            extra={
              <Space>
                <Button onClick={handleReset} icon={<ReloadOutlined />}>Reset</Button>
              </Space>
            }
          >
            <Form
              form={form}
              layout="horizontal"
              onFinish={handleSearch}
              initialValues={{ status: '', ratingFilter: undefined }}
              labelCol={{ span: 8 }}
              wrapperCol={{ span: 16 }}
            >
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item name="search" label="Tìm kiếm">
                    <Input placeholder="Comment / User / Product" prefix={<SearchOutlined />} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="status" label="Trạng thái">
                    <Select allowClear placeholder="Chọn trạng thái">
                      <Option value="APPROVED">Đã duyệt</Option>
                      <Option value="PENDING">Chờ duyệt</Option>
                      <Option value="HIDDEN">Đã ẩn</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="productId" label="Sản phẩm">
                    <Select
                      showSearch
                      optionFilterProp="children"
                      placeholder="Chọn sản phẩm"
                      allowClear
                      style={{ width: '100%' }}
                    >
                      {products.map((product) => (
                        <Option key={product.id} value={product.id}>
                          {product.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
             <Col span={8}>
  <Form.Item name="ratingFilter" label="Lọc theo sao">
    <Select allowClear placeholder="Chọn mức sao">
      <Option value="5">5 sao</Option>
      <Option value="4+">4+ sao</Option>
      <Option value="3+">3+ sao</Option>
      <Option value="2+">2+ sao</Option>
      <Option value="1+">1+ sao</Option>
    </Select>
  </Form.Item>
</Col>
                <Col span={8}>
                  <Form.Item name="dateRange" label="Ngày tạo">
                    <DatePicker.RangePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Form.Item wrapperCol={{ offset: 8, span: 16 }}>
                    <Space>
                      <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                        Tìm kiếm
                      </Button>
                    </Space>
                  </Form.Item>
                </Col>
              </Row>
            </Form>
          </Card>
        </Col>
      </Row>

      {/* Reviews Table - Enhanced with Better Styling */}
      <Row gutter={16}>
        <Col span={24}>
          <Card 
            title={
              <Space>
                <StarFilled style={{ color: '#faad14' }} />
                <Text strong>Danh sách Đánh giá</Text>
                <Badge count={total} style={{ backgroundColor: '#52c41a' }} />
              </Space>
            } 
            style={{ borderRadius: '12px' }}
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Spin size="large" tip="Đang tải đánh giá..." />
              </div>
            ) : reviews.length > 0 ? (
              <>
                <Table
                  columns={columns}
                  dataSource={reviews}
                  rowKey="id"
                  pagination={false}
                  loading={loading}
                  scroll={{ x: 1200 }}
                  rowClassName={(record, index) => index % 2 === 0 ? 'ant-table-row-level-0 even-row' : ''}
                  style={{ borderRadius: '8px', overflow: 'hidden' }}
                />
                <div style={{ textAlign: 'center', padding: '24px', borderTop: '1px solid #f0f0f0' }}>
                  <Pagination
                    current={currentPage + 1}
                    total={total}
                    pageSize={pageSize}
                    showSizeChanger
                    showQuickJumper
                    onChange={handlePageChange}
                    onShowSizeChange={(current, size) => handlePageChange(1, size)}
                    showTotal={(total, range) => `Hiển thị ${range[0]}-${range[1]} của ${total} mục`}
                  />
                </div>
              </>
            ) : (
              <Empty 
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <Space direction="vertical" style={{ textAlign: 'center' }}>
                    <Text strong>Không có đánh giá nào</Text>
                    <Text type="secondary">Thử thay đổi bộ lọc để xem kết quả.</Text>
                  </Space>
                }
              />
            )}
          </Card>
        </Col>
      </Row>

      {/* Detail Modal - Enhanced with Replies */}
      <Modal
        title={
          <Space>
            <StarFilled style={{ color: '#faad14' }} />
            <Text strong>Chi tiết Đánh giá</Text>
          </Space>
        }
        open={showDetailModal}
        onCancel={() => setShowDetailModal(false)}
        footer={null}
        width={900}
        style={{ top: 20 }}
      >
        {detailLoading ? (
          <div style={{ textAlign: 'center', padding: '40px' }}>
            <Spin size="large" tip="Đang tải chi tiết..." />
          </div>
        ) : selectedReview && detailedReview ? (
          <Row gutter={16}>
            <Col span={12}>
              <Descriptions 
                title="Thông tin cơ bản" 
                bordered 
                column={1} 
                size="small"
                style={{ background: '#fafafa', borderRadius: '8px' }}
              >
                <Descriptions.Item label="Người dùng">
                  <Space>
                    <Avatar icon={<UserOutlined />} size="small" />
                    <Text strong>{selectedReview.userName}</Text>
                    <Text type="secondary">(ID: {selectedReview.userId})</Text>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Sản phẩm">
                  <Text strong>{selectedReview.productName}</Text>
                  <Text type="secondary">(ID: {selectedReview.productId})</Text>
                </Descriptions.Item>
                <Descriptions.Item label="Điểm đánh giá">
                  <Space>
                    <Rate disabled value={selectedReview.rating} style={{ fontSize: '14px' }} />
                    <Text strong>{selectedReview.rating}/5</Text>
                  </Space>
                </Descriptions.Item>
                <Descriptions.Item label="Nhận xét">
                  <Paragraph style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{selectedReview.comment}</Paragraph>
                </Descriptions.Item>
                {selectedReview.imageUrls && selectedReview.imageUrls.length > 0 && (
                  <Descriptions.Item label="Hình ảnh">
                    <Space wrap>
                      {selectedReview.imageUrls.map((url, idx) => (
                        <Image 
                          key={idx} 
                          src={url} 
                          width={80} 
                          height={80}
                          style={{ borderRadius: '4px' }}
                        />
                      ))}
                    </Space>
                  </Descriptions.Item>
                )}
                <Descriptions.Item label="Trạng thái">
                  <Tag color={selectedReview.status === 'APPROVED' ? 'green' : selectedReview.status === 'PENDING' ? 'orange' : 'red'}>
                    {selectedReview.status}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Ngày tạo">
                  <Text type="secondary">{new Date(selectedReview.createdAt).toLocaleString('vi-VN')}</Text>
                </Descriptions.Item>
              </Descriptions>
            </Col>
            <Col span={12}>
              {/* NEW: Replies Section */}
              {detailedReview.replies && detailedReview.replies.length > 0 ? (
                <Card 
                  title={
                    <Space>
                      <MessageOutlined />
                      <Text strong>Phản hồi từ Admin ({detailedReview.replies.length})</Text>
                    </Space>
                  } 
                  style={{ borderRadius: '8px' }}
                >
                  <Collapse accordion ghost>
                    {detailedReview.replies.map((reply, idx) => (
                      <Panel 
                        key={reply.id || idx} 
                        header={
                          <Space>
                            <Avatar icon={<UserOutlined />} size="small" style={{ background: '#1890ff' }} />
                            <Text strong>Admin - {reply.userName}</Text>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              {new Date(reply.createdAt).toLocaleString('vi-VN')}
                            </Text>
                          </Space>
                        }
                      >
                        <Paragraph style={{ margin: 0 }}>{reply.content}</Paragraph>
                      </Panel>
                    ))}
                  </Collapse>
                </Card>
              ) : (
                <Alert
                  message="Chưa có phản hồi"
                  type="info"
                  showIcon
                  style={{ borderRadius: '8px' }}
                />
              )}
            </Col>
          </Row>
        ) : (
          <Empty description="Không tải được chi tiết đánh giá." />
        )}
      </Modal>

      {/* Reply Modal - Enhanced */}
      <Modal
        title={
          <Space>
            <MessageOutlined />
            <Text strong>Phản hồi Đánh giá</Text>
          </Space>
        }
        open={showReplyModal}
        onCancel={() => setShowReplyModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setShowReplyModal(false)}>
            Hủy
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={() => handleReply(selectedReview?.id)}
            loading={updatingStatus === selectedReview?.id}
            disabled={!replyContent.trim()}
          >
            Gửi Phản hồi
          </Button>,
        ]}
        width={600}
      >
        {selectedReview && (
          <Alert
            message={
              <Space>
                <Text strong>{selectedReview.userName}</Text> - {selectedReview.productName}
              </Space>
            }
            type="info"
            showIcon
            style={{ marginBottom: '16px', borderRadius: '6px' }}
          />
        )}
        <Input.TextArea
          rows={4}
          value={replyContent}
          onChange={(e) => setReplyContent(e.target.value)}
          placeholder="Nhập nội dung phản hồi chi tiết và hữu ích..."
          maxLength={500}
          showCount
          style={{ borderRadius: '6px' }}
        />
      </Modal>
    </div>
  );
};

export default AdminReviewListPage;