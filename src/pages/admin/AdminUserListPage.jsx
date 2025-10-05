import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Popconfirm,
  message,
  Modal,
  Form,
  Input,
  notification,
  Card,
  Row,
  Col,
  Layout,
  Statistic,
  Divider,
  Space,
  Typography,
  Tag,
  Avatar,
  Spin,
  Empty,
  List,
  Image,
} from 'antd';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  ResponsiveContainer,
} from 'recharts';
import {
  UserOutlined,
  BarChartOutlined,
  LineChartOutlined,
  CalendarOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
  ShoppingCartOutlined,
  EnvironmentOutlined,
  PhoneOutlined,
  CreditCardOutlined,
  TruckOutlined,
  QrcodeOutlined,
} from '@ant-design/icons';
import adminUserService from '../../api/admin/adminUserService';
import adminOrderService from '../../api/admin/adminOrderService';

const { Header, Content } = Layout;
const { Title, Text } = Typography;

const AdminUserPage = () => {
  const [users, setUsers] = useState([]);
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const [dailyData, setDailyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [yearlyData, setYearlyData] = useState([]);
  const [loadingCharts, setLoadingCharts] = useState(false);
  const [expandedRowKeys, setExpandedRowKeys] = useState([]);
  const [userOrders, setUserOrders] = useState({});
  const [ordersLoading, setOrdersLoading] = useState({});

  const fetchChartsData = async () => {
    setLoadingCharts(true);
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();
    try {
      const dailyRes = await adminUserService.getDailyNewUsers(currentMonth, currentYear);
      const dailyRaw = dailyRes.data || dailyRes;
      const formattedDaily = Object.entries(dailyRaw).map(([day, count]) => ({
        day,
        count,
      }));
      setDailyData(formattedDaily);

      const monthlyRes = await adminUserService.getMonthlyNewUsers(currentYear);
      const monthlyRaw = monthlyRes.data || monthlyRes;
      const formattedMonthly = Object.entries(monthlyRaw).map(([month, count]) => ({
        month: `Tháng ${month}`,
        count,
      }));
      setMonthlyData(formattedMonthly);

      const yearlyRes = await adminUserService.getYearlyNewUsers();
      const yearlyRaw = yearlyRes.data || yearlyRes;
      const formattedYearly = Object.entries(yearlyRaw).map(([year, count]) => ({
        year,
        count,
      }));
      setYearlyData(formattedYearly);

      notification.success({
        message: 'Tải dữ liệu biểu đồ thành công',
        description: 'Dữ liệu thống kê người dùng mới đã được cập nhật.',
        placement: 'topRight',
        duration: 3,
      });
    } catch (err) {
      notification.error({
        message: 'Lỗi khi tải dữ liệu biểu đồ',
        description: err.message || 'Có lỗi xảy ra, vui lòng thử lại.',
        placement: 'topRight',
        duration: 3,
      });
    }
    setLoadingCharts(false);
  };

  const fetchUsers = async (page = 1, size = 10) => {
    setLoading(true);
    try {
      const res = await adminUserService.getUsers(page - 1, size);
      const data = res.data;

      setUsers(data.data);
      setCurrent(data.currentPage + 1);
      setPageSize(data.pageSize);
      setTotal(data.totalElements);

      notification.success({
        message: 'Tải dữ liệu thành công',
        description: `Đã tải ${data.data.length} người dùng.`,
        placement: 'topRight',
        duration: 3,
      });
    } catch (err) {
      notification.error({
        message: 'Lỗi khi tải danh sách người dùng',
        description: err.message || 'Có lỗi xảy ra, vui lòng thử lại.',
        placement: 'topRight',
        duration: 3,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
    fetchChartsData();
  }, []);

  const fetchUserOrders = async (userId) => {
    if (userOrders[userId]) return;
    if (ordersLoading[userId]) return;
    setOrdersLoading(prev => ({ ...prev, [userId]: true }));
    try {
      const apiRes = await adminOrderService.getOrdersByUser(userId);
      const ordersData = Array.isArray(apiRes.data) ? apiRes.data : (apiRes || []);
      const sortedOrders = ordersData.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
      setUserOrders(prev => ({ ...prev, [userId]: sortedOrders.slice(0, 5) }));
    } catch (err) {
      console.error('Error fetching orders for user', userId, err);
      notification.error({
        message: 'Lỗi khi tải lịch sử đơn hàng',
        description: err.response?.data?.message || err.message || `Không thể tải đơn hàng cho người dùng ${userId}.`,
        placement: 'topRight',
        duration: 3,
      });
    } finally {
      setOrdersLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  const handleExpandedRowsChange = (keys) => {
    setExpandedRowKeys(keys);
    keys.forEach(key => {
      if (!userOrders[key] && !ordersLoading[key]) {
        fetchUserOrders(key);
      }
    });
  };

  const handleDelete = async (id) => {
    try {
      await adminUserService.deleteUser(id);
      notification.success({
        message: 'Xoá người dùng thành công',
        description: `Người dùng với ID ${id} đã được xoá.`,
        placement: 'topRight',
        duration: 3,
      });
      fetchUsers(current, pageSize);
      setUserOrders(prev => {
        const newOrders = { ...prev };
        delete newOrders[id];
        return newOrders;
      });
      setOrdersLoading(prev => {
        const newLoading = { ...prev };
        delete newLoading[id];
        return newLoading;
      });
    } catch (err) {
      notification.error({
        message: 'Lỗi xoá người dùng',
        description: err.message || 'Không thể xoá người dùng, vui lòng thử lại.',
        placement: 'topRight',
        duration: 3,
      });
    }
  };

  const handleTableChange = (pagination) => {
    fetchUsers(pagination.current, pagination.pageSize);
  };

  const getRoleTag = (role) => {
    const roleConfig = {
      ADMIN: { color: 'volcano', text: 'Quản trị viên' },
      USER: { color: 'geekblue', text: 'Người dùng' },
      MODERATOR: { color: 'purple', text: 'Điều hành' },
    };
    const config = roleConfig[role] || { color: 'default', text: role };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const getStatusTag = (status) => {
    const statusConfig = {
      COMPLETED: { color: 'green', text: 'Hoàn thành' },
      PENDING: { color: 'orange', text: 'Chờ xử lý' },
      CANCELLED: { color: 'red', text: 'Đã huỷ' },
      WAITING_FOR_PAYMENT: { color: 'gold', text: 'Chờ thanh toán' },
    };
    const config = statusConfig[status] || { color: 'default', text: status };
    return <Tag color={config.color}>{config.text}</Tag>;
  };

  const getPaymentMethodTag = (method) => {
    const methodConfig = {
      COD: { color: 'cyan', text: 'Thanh toán khi nhận hàng', icon: <TruckOutlined /> },
      SEPAY: { color: 'blue', text: 'Thanh toán online', icon: <CreditCardOutlined /> },
    };
    const config = methodConfig[method] || { color: 'default', text: method, icon: null };
    return (
      <Tag color={config.color}>
        {config.icon && <span style={{ marginRight: 4 }}>{React.createElement(config.icon)}</span>}
        {config.text}
      </Tag>
    );
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 80,
      render: (id) => <Text strong>{id}</Text>,
    },
    {
      title: 'Người dùng',
      key: 'userInfo',
      width: 200,
      render: (_, record) => (
        <Space>
          <Avatar icon={<UserOutlined />} size="small" style={{ backgroundColor: '#1890ff' }} />
          <Space direction="vertical" size={0}>
            <Text strong>{record.username}</Text>
            <Text type="secondary" style={{ fontSize: '12px' }}>{record.email}</Text>
          </Space>
        </Space>
      ),
    },
    {
      title: 'Vai trò',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      render: getRoleTag,
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 100,
      render: (_, record) => (
        <Popconfirm
          title="Xác nhận xoá"
          description={
            <>
              <ExclamationCircleOutlined style={{ color: 'red', marginRight: 8 }} />
              Bạn có chắc muốn xoá người dùng <strong>"{record.username}"</strong>?
            </>
          }
          onConfirm={() => handleDelete(record.id)}
          okText="Đồng ý"
          okButtonProps={{ danger: true }}
          cancelText="Huỷ"
          placement="topRight"
          icon={<ExclamationCircleOutlined style={{ color: 'red' }} />}
        >
          <Button type="text" danger icon={<DeleteOutlined />} size="small">
            Xoá
          </Button>
        </Popconfirm>
      ),
    },
  ];

  const expandedRowRender = (record) => {
    const orders = userOrders[record.id] || [];
    const isLoadingOrders = ordersLoading[record.id];
    if (isLoadingOrders) {
      return (
        <div style={{ padding: '16px', textAlign: 'center' }}>
          <Spin size="small" /> <Text type="secondary">Đang tải lịch sử đơn hàng...</Text>
        </div>
      );
    }
    if (orders.length === 0 && expandedRowKeys.includes(record.id)) {
      return (
        <div style={{ padding: '16px', textAlign: 'center' }}>
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có đơn hàng nào hoặc lỗi tải dữ liệu." />
        </div>
      );
    }
    if (orders.length === 0) {
      return null; // Don't show empty if not expanded
    }
    return (
      <div style={{ padding: '16px' }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <Title level={5} style={{ margin: 0, color: '#1890ff' }}>
            <ShoppingCartOutlined style={{ marginRight: 8 }} />
            Lịch sử đơn hàng gần đây (5 đơn mới nhất)
          </Title>
          <List
            dataSource={orders}
            renderItem={(order) => (
              <List.Item style={{ marginBottom: 16, borderRadius: 8, boxShadow: '0 1px 4px rgba(0,21,41,.08)' }}>
                <Card 
                  size="small" 
                  title={
                    <Space size={12}>
                      <Text strong style={{ color: '#1890ff' }}>Đơn hàng #{order.orderId}</Text>
                      <getStatusTag status={order.status} />
                      <getPaymentMethodTag method={order.paymentMethod} />
                    </Space>
                  }
                  extra={
                    <Space size={8}>
                      <Text type="secondary">
                        <CalendarOutlined style={{ marginRight: 4 }} />
                        {new Date(order.orderDate).toLocaleDateString('vi-VN')}
                      </Text>
                      {order.trackingNumber && (
                        <Tag color="green">Mã vận đơn: {order.trackingNumber}</Tag>
                      )}
                    </Space>
                  }
                  style={{ width: '100%', border: 'none' }}
                  bodyStyle={{ padding: '12px' }}
                >
                  <Row gutter={16} style={{ marginBottom: 12 }}>
                    <Col span={12}>
                      <Text strong>Tổng tiền: </Text>
                      <Text style={{ color: '#52c41a', fontSize: 16 }}>
                        {(order.totalAmount || 0).toLocaleString('vi-VN')} VND
                      </Text>
                    </Col>
                    <Col span={12}>
                      <Text strong>Trạng thái thanh toán: </Text>
                      <Tag color={order.paymentStatus === 'COMPLETED' ? 'green' : 'orange'}>
                        {order.paymentStatus || 'Chưa thanh toán'}
                      </Tag>
                    </Col>
                  </Row>
                  {order.recipientName && (
                    <Row gutter={16} style={{ marginBottom: 12 }}>
                      <Col span={24}>
                        <Space>
                          <EnvironmentOutlined style={{ color: '#1890ff' }} />
                          <Text>
                            <strong>{order.recipientName}</strong> – {order.phone ? <PhoneOutlined style={{ marginRight: 4 }} /> : null} {order.phone}
                          </Text>
                        </Space>
                        <Text type="secondary" style={{ display: 'block', marginLeft: 20 }}>
                          {order.fullAddress || `${order.street}, ${order.ward}, ${order.district}, ${order.city}`}
                        </Text>
                      </Col>
                    </Row>
                  )}
                  {order.qrCodeUrl && (
                    <Row gutter={16} style={{ marginBottom: 12 }}>
                      <Col span={24}>
                        <Space>
                          <QrcodeOutlined style={{ color: '#1890ff' }} />
                          <Text>Mã QR thanh toán</Text>
                        </Space>
                        <Image src={order.qrCodeUrl} width={100} preview={false} style={{ marginTop: 4 }} />
                      </Col>
                    </Row>
                  )}
                  <Divider style={{ margin: '12px 0' }} />
                  <Title level={6} style={{ margin: 0, color: '#262626' }}>Chi tiết sản phẩm</Title>
                  <List
                    size="small"
                    dataSource={order.items || []}
                    renderItem={(item) => (
                      <List.Item style={{ padding: '8px 0', border: 'none' }}>
                        <Row gutter={12} align="middle" style={{ width: '100%' }}>
                          <Col span={6}>
                            <Image
                              src={item.productImageUrl}
                              width={50}
                              height={50}
                              preview={false}
                              style={{ borderRadius: 4 }}
                              fallback="https://via.placeholder.com/50?text=No+Image"
                            />
                          </Col>
                          <Col span={12}>
                            <Text strong style={{ display: 'block' }}>{item.productName}</Text>
                            <Text type="secondary" style={{ fontSize: '12px' }}>
                              Kích thước: {item.size} | Số lượng: {item.quantity}
                            </Text>
                          </Col>
                          <Col span={6} style={{ textAlign: 'right' }}>
                            <Text strong style={{ color: '#52c41a' }}>
                              {(item.price * item.quantity).toLocaleString('vi-VN')} VND
                            </Text>
                          </Col>
                        </Row>
                      </List.Item>
                    )}
                    bordered={false}
                    style={{ background: '#fafafa', padding: '8px', borderRadius: 4 }}
                  />
                </Card>
              </List.Item>
            )}
            style={{ margin: 0 }}
            bordered={false}
          />
          {record.addresses && record.addresses.length > 0 && (
            <>
              <Divider style={{ margin: '24px 0 16px 0' }} />
              <Title level={5} style={{ margin: 0, color: '#1890ff' }}>
                Địa chỉ giao hàng mặc định
              </Title>
              <Row gutter={[16, 16]}>
                {record.addresses.map((addr) => (
                  <Col span={24} md={12} key={addr.id}>
                    <Card 
                      size="small" 
                      bordered={false} 
                      hoverable 
                      style={{ 
                        background: '#f5f5f5', 
                        borderRadius: 8,
                        padding: '12px',
                      }}
                    >
                      <Space direction="vertical" style={{ width: '100%' }}>
                        <Text strong>{addr.recipientName}</Text>
                        <Text type="secondary" style={{ fontSize: '14px' }}>
                          {addr.street}, {addr.ward}, {addr.district}, {addr.city}
                        </Text>
                        <Text type="secondary">
                          📞 {addr.phone}
                        </Text>
                      </Space>
                    </Card>
                  </Col>
                ))}
              </Row>
            </>
          )}
        </Space>
      </div>
    );
  };

  const todayCount = dailyData.find(d => d.day === new Date().getDate().toString())?.count || dailyData[dailyData.length - 1]?.count || 0;
  const monthlyNewCount = dailyData.reduce((sum, d) => sum + d.count, 0);
  const growthPercent = total > 0 ? ((monthlyNewCount / total) * 100).toFixed(1) : 0;

  const chartContainerStyle = { height: 300, width: '100%' };

  return (
    <Layout style={{ minHeight: '100vh', backgroundColor: '#f0f2f5' }}>
      <Header style={{ 
        background: '#fff', 
        padding: '0 24px', 
        boxShadow: '0 2px 8px rgba(0, 21, 41, 0.08)',
        display: 'flex',
        alignItems: 'center',
        height: 'auto',
        minHeight: 64,
      }}>
        <Title level={2} style={{ margin: 0, color: '#1890ff', display: 'flex', alignItems: 'center' }}>
          <UserOutlined style={{ marginRight: 12, fontSize: '24px' }} />
          Quản lý người dùng
        </Title>
      </Header>
      <Content style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
        <Card 
          title={
            <Space>
              <BarChartOutlined />
              <Text strong>Thống kê người dùng mới</Text>
            </Space>
          } 
          style={{ marginBottom: 24, borderRadius: 8, boxShadow: '0 2px 8px rgba(0, 21, 41, 0.08)' }} 
          loading={loadingCharts}
          bodyStyle={{ padding: '24px' }}
        >
          <Row gutter={[24, 24]}>
            <Col xs={24} sm={8}>
              <Statistic
                title={<Space><UserOutlined style={{ color: '#3f8600' }} />Tổng người dùng</Space>}
                value={total}
                valueStyle={{ color: '#3f8600', fontSize: '24px' }}
                prefix={<UserOutlined style={{ fontSize: '18px' }} />}
              />
            </Col>
            <Col xs={24} sm={8}>
              <Statistic
                title={<Space><CalendarOutlined style={{ color: '#1890ff' }} />Người dùng mới hôm nay</Space>}
                value={todayCount}
                valueStyle={{ color: '#1890ff', fontSize: '24px' }}
                prefix={<CalendarOutlined style={{ fontSize: '18px' }} />}
              />
            </Col>
            <Col xs={24} sm={8}>
              <Statistic
                title={<Space><LineChartOutlined style={{ color: monthlyNewCount > 0 ? '#52c41a' : '#ff4d4f' }} />Tăng trưởng tháng này</Space>}
                value={growthPercent}
                precision={1}
                valueStyle={{ color: monthlyNewCount > 0 ? '#52c41a' : '#ff4d4f', fontSize: '24px' }}
                suffix="%"
                prefix={<LineChartOutlined style={{ fontSize: '18px' }} />}
              />
            </Col>
          </Row>
          <Divider style={{ margin: '24px 0' }} />
          <Row gutter={[24, 24]}>
            <Col xs={24} lg={12}>
              <Title level={5} style={{ marginBottom: 16, color: '#262626' }}>
                Biểu đồ người dùng mới theo ngày (Tháng {new Date().getMonth() + 1}/{new Date().getFullYear()})
              </Title>
              <div style={chartContainerStyle}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="day" stroke="#8c8c8c" fontSize={12} />
                    <YAxis stroke="#8c8c8c" fontSize={12} />
                    <Tooltip formatter={(value) => [`${value} người dùng`, 'Số lượng']} />
                    <Legend />
                    <Line type="monotone" dataKey="count" stroke="#1890ff" strokeWidth={2} dot={{ fill: '#1890ff', strokeWidth: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Col>
            <Col xs={24} lg={12}>
              <Title level={5} style={{ marginBottom: 16, color: '#262626' }}>
                Biểu đồ người dùng mới theo tháng ({new Date().getFullYear()})
              </Title>
              <div style={chartContainerStyle}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                    <XAxis dataKey="month" stroke="#8c8c8c" fontSize={12} />
                    <YAxis stroke="#8c8c8c" fontSize={12} />
                    <Tooltip formatter={(value) => [`${value} người dùng`, 'Số lượng']} />
                    <Legend />
                    <Bar dataKey="count" fill="#52c41a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Col>
          </Row>
          {yearlyData.length > 0 && (
            <Row gutter={[24, 24]} style={{ marginTop: 24 }}>
              <Col span={24}>
                <Title level={5} style={{ marginBottom: 16, color: '#262626' }}>
                  Biểu đồ người dùng mới theo năm
                </Title>
                <div style={{ ...chartContainerStyle, height: 350 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={yearlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                      <XAxis dataKey="year" stroke="#8c8c8c" fontSize={12} />
                      <YAxis stroke="#8c8c8c" fontSize={12} />
                      <Tooltip formatter={(value) => [`${value} người dùng`, 'Số lượng']} />
                      <Legend />
                      <Line type="monotone" dataKey="count" stroke="#fa8c16" strokeWidth={2} dot={{ fill: '#fa8c16', strokeWidth: 2 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Col>
            </Row>
          )}
        </Card>

        <Card 
          title={
            <Space>
              <UserOutlined />
              <Text strong>Danh sách người dùng</Text>
            </Space>
          } 
          style={{ borderRadius: 8, boxShadow: '0 2px 8px rgba(0, 21, 41, 0.08)' }}
          bodyStyle={{ padding: '24px' }}
        >
          <Table
            rowKey="id"
            columns={columns}
            dataSource={users}
            loading={loading}
            pagination={{
              current: current,
              pageSize: pageSize,
              showSizeChanger: true,
              total: total,
              showTotal: (total, range) => (
                <Text type="secondary">
                  Hiển thị {range[0]}-{range[1]} trên {total} người dùng
                </Text>
              ),
              showQuickJumper: true,
              pageSizeOptions: ['10', '20', '50', '100'],
            }}
            onChange={handleTableChange}
            expandable={{
              expandedRowRender,
              expandedRowKeys,
              onExpandedRowsChange: handleExpandedRowsChange,
              rowExpandable: () => true,
              expandRowByClick: true,
              expandedRowClassName: () => 'expandable-row',
            }}
            scroll={{ x: 800 }}
            bordered={false}
            size="middle"
          />
        </Card>
      </Content>

      <style jsx>{`
        .expandable-row {
          background: #fafafa;
        }
        .ant-card {
          border-radius: 8px;
        }
        .ant-table {
          background: transparent;
        }
        .ant-statistic-content-value {
          font-size: 28px !important;
        }
        @media (max-width: 768px) {
          .ant-statistic-content-value {
            font-size: 24px !important;
          }
        }
        .ant-list-item {
          margin-bottom: 0 !important;
        }
      `}</style>
    </Layout>
  );
};

export default AdminUserPage;