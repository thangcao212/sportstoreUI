import React, { useState, useEffect, useRef } from 'react';
import { Tabs, Form, Input, Button, Space, Avatar, Card, Table, Typography, message, Row, Col, DatePicker, Divider, Modal, Tag, Spin, Select, Image, Popconfirm, Tooltip, Checkbox } from 'antd';
import { UserOutlined, EditOutlined, SaveOutlined, LockOutlined, MailOutlined, LogoutOutlined, EnvironmentOutlined, CalendarOutlined, CameraOutlined, PlusOutlined, DeleteOutlined, EditTwoTone, CloseOutlined, EyeOutlined, ExclamationCircleOutlined, CommentOutlined } from '@ant-design/icons';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import userService from '../api/userService';
import orderService from '../api/orderService';
import provinceService from '../api/provinceService';
import dayjs from 'dayjs';

const { TabPane } = Tabs;
const { Title, Text } = Typography;
const { Option } = Select;

const ProfilePage = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [activeKey, setActiveKey] = useState('personal');
  const [personalForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [forgotForm] = Form.useForm();
  const [addressForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [addressModalVisible, setAddressModalVisible] = useState(false);
  const [currentAddress, setCurrentAddress] = useState(null);
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [orderLoading, setOrderLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadProfileData();
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const loadProfileData = async () => {
    try {
      setLoading(true);

      // 1. TẢI PROFILE
      const profileRes = await userService.getProfile();
      const profileData = profileRes?.data || profileRes || {};

      personalForm.setFieldsValue({
        username: profileData.username,
        email: profileData.email,
        phone: profileData.phone,
        birthday: profileData.birthday ? dayjs(profileData.birthday) : null,
      });
      setAvatarUrl(profileData.avatar || '');

      // 2. TẢI RIÊNG DANH SÁCH ĐỊA CHỈ (API RIÊNG)
      try {
        const addrRes = await userService.getAddresses();
        const addrList = (addrRes?.data || addrRes || []).map(addr => ({
          ...addr,
          isDefault: addr.default || addr.isDefault || false  // Chuẩn hóa field
        }));
        setAddresses(addrList);
      } catch (err) {
        console.error('Lỗi tải địa chỉ:', err);
        message.error('Không tải được danh sách địa chỉ');
        setAddresses([]);
      }

      // 3. TẢI TỈNH/THÀNH
      try {
        const provinceRes = await provinceService.getAllProvinces();
        setProvinces(provinceRes?.data || provinceRes || []);
      } catch (e) {
        console.warn('Không tải được danh sách tỉnh:', e);
        setProvinces([]);
      }

      // 4. TẢI LỊCH SỬ ĐƠN HÀNG
      try {
        const ordersRes = await orderService.getUserOrderHistory({ page: 0, size: 10 });
        const payload = ordersRes?.data || ordersRes || {};
        const list = Array.isArray(payload) ? payload : payload.content || payload.orders || payload.data || [];
        setOrders(list);
      } catch (e) {
        console.warn('Không tải được lịch sử đơn hàng:', e);
        setOrders([]);
      }

    } catch (error) {
      message.error('Lỗi tải thông tin hồ sơ: ' + (error?.message || error));
    } finally {
      setLoading(false);
    }
  };

  const getVietnameseStatus = (status) => {
    const map = {
      PENDING: 'Chờ xác nhận', WAITING_FOR_PAYMENT: 'Chờ thanh toán', PROCESSING: 'Đang xử lý',
      SHIPPED: 'Đã gửi hàng', DELIVERED: 'Đã giao hàng', COMPLETED: 'Hoàn thành', CANCELED: 'Đã hủy',
    };
    return map[status] || status || '';
  };

  // Trong ProfilePage.jsx, thêm hàm này vào sau các hàm khác
const handleCancelOrder = async (orderId) => {
  Modal.confirm({
    title: 'Xác nhận hủy đơn hàng',
    content: 'Bạn có chắc chắn muốn hủy đơn hàng này?',
    okText: 'Có, hủy đơn',
    cancelText: 'Không',
    okType: 'danger',
    onOk: async () => {
      try {
        setLoading(true);
        const res = await orderService.cancelOrder(orderId);
        message.success('Hủy đơn hàng thành công!');
        
        // Cập nhật lại danh sách đơn hàng
        loadProfileData();
        
        // Nếu đang xem chi tiết đơn hàng bị hủy, đóng modal
        if (currentOrder && currentOrder.orderId === orderId) {
          setOrderModalVisible(false);
        }
      } catch (error) {
        message.error('Không thể hủy đơn hàng: ' + (error?.message || 'Vui lòng thử lại'));
      } finally {
        setLoading(false);
      }
    },
  });
};

  const getPaymentMethodDisplay = (method) => {
    const map = { COD: 'Thanh toán khi nhận hàng (COD)', SEPAY: 'Thanh toán qua Vietin Bank (SEPAY)' };
    return map[method] || method || '';
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setPreviewUrl(preview);
    setAvatarFile(file);
    await handleAvatarUpload(file);
    e.target.value = '';
  };

  const handleAvatarUpload = async (file) => {
    const isValidType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
    const isLt2M = file.size / 1024 / 1024 < 2;
    if (!isValidType || !isLt2M) {
      message.error(isValidType ? 'Ảnh phải nhỏ hơn 2MB!' : 'Chỉ cho phép JPG, PNG, WebP!');
      setPreviewUrl(''); setAvatarFile(null);
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await userService.uploadAvatar(formData);
      const url = res?.data?.data || res?.data || (typeof res?.data === 'string' ? res.data : res?.url);
      if (url) {
        setAvatarUrl(url);
        message.success('Upload avatar thành công!');
        loadProfileData();
      }
    } catch (err) {
      message.error('Upload thất bại: ' + (err?.message || err));
    } finally {
      setUploading(false);
      setPreviewUrl('');
      setAvatarFile(null);
    }
  };

  const triggerAvatarUpload = () => fileInputRef.current?.click();

  const onPersonalFinish = async (values) => {
    try {
      const updateData = {
        username: values.username,
        phone: values.phone,
        birthday: values.birthday ? values.birthday.format('YYYY-MM-DD') : null,
      };
      await userService.updateProfile(updateData);
      message.success('Cập nhật thông tin thành công!');
      setIsEditing(false);
      loadProfileData();
    } catch (error) {
      message.error('Cập nhật thất bại: ' + (error?.message || error));
    }
  };

  const onPasswordFinish = async (values) => {
    try {
      await userService.changePassword({ oldPassword: values.oldPassword, newPassword: values.newPassword });
      message.success('Đổi mật khẩu thành công!');
      passwordForm.resetFields();
    } catch (error) {
      message.error('Đổi mật khẩu thất bại: ' + (error?.message || error));
    }
  };

  const handleForgotPassword = async (values) => {
    try {
      await userService.forgotPassword({ email: values.email });
      message.success('Email reset password đã gửi! Kiểm tra hộp thư nhé');
      setIsModalVisible(false);
      forgotForm.resetFields();
    } catch (error) {
      message.error('Gửi email thất bại: ' + (error?.message || error));
    }
  };

  const handleLogoutAll = () => {
    Modal.confirm({
      title: 'Đăng xuất tất cả thiết bị?',
      content: 'Bạn sẽ cần đăng nhập lại trên mọi thiết bị.',
      onOk: async () => {
        try {
          await userService.logoutAll();
          logout();
          navigate('/login');
          message.success('Đăng xuất tất cả thành công!');
        } catch (error) {
          message.error('Lỗi đăng xuất: ' + (error?.message || error));
        }
      },
    });
  };

  const handleViewOrder = async (orderId) => {
    setOrderLoading(true);
    try {
      const res = await orderService.getOrderDetails(orderId);
      setCurrentOrder(res?.data || res);
      setOrderModalVisible(true);
    } catch (error) {
      message.error('Lỗi tải chi tiết đơn hàng');
    } finally {
      setOrderLoading(false);
    }
  };

  const handleReviewOrder = (record) => {
    if (record.status !== 'COMPLETED') return message.warning('Chỉ đánh giá được đơn hàng hoàn thành!');
    const firstProductId = record.items?.[0]?.productId;
    if (firstProductId) {
      navigate(`/products/${firstProductId}`);
    }
  };
  const orderColumns = [
  { title: 'Mã đơn', dataIndex: 'orderId', key: 'orderId' },
  { title: 'Ngày đặt', dataIndex: 'orderDate', key: 'orderDate', render: (date) => date ? dayjs(date).format('DD/MM/YYYY') : '' },
  { 
    title: 'Trạng thái', 
    dataIndex: 'status', 
    key: 'status', 
    render: (status) => {
      let color = 'blue';
      if (status === 'CANCELED') color = 'red';
      if (status === 'COMPLETED') color = 'green';
      if (status === 'PENDING') color = 'orange';
      return <Tag color={color}>{getVietnameseStatus(status)}</Tag>;
    }
  },
  { title: 'Tổng tiền', dataIndex: 'totalAmount', key: 'totalAmount', render: (amount) => amount ? `${amount.toLocaleString()} VNĐ` : '0 VNĐ' },

  { 
    title: 'Hành động', 
    key: 'actions', 
    render: (_, record) => (
      <Space>
        <Button 
          type="link" 
          icon={<EyeOutlined />} 
          onClick={() => handleViewOrder(record.orderId)}
        >
          Xem chi tiết
        </Button>
        
        {/* Nút hủy đơn - chỉ hiển thị cho đơn PENDING */}
        {record.status === 'PENDING' && (
          <Popconfirm
            title="Hủy đơn hàng"
            description="Bạn có chắc chắn muốn hủy đơn hàng này?"
            onConfirm={() => handleCancelOrder(record.orderId)}
            okText="Có, hủy đơn"
            cancelText="Không"
            okType="danger"
          >
            <Button 
              type="link" 
              danger 
              icon={<DeleteOutlined />}
            >
              Hủy đơn
            </Button>
          </Popconfirm>
        )}
        
        {/* Nút đánh giá - chỉ hiển thị cho đơn COMPLETED */}
        {record.status === 'COMPLETED' && (
          <Button 
            type="link" 
            icon={<CommentOutlined />} 
            onClick={() => handleReviewOrder(record)} 
            style={{ color: '#52c41a' }}
          >
            Đánh giá sản phẩm
          </Button>
        )}
      </Space>
    ) 
  },
];
  const orderItemColumns = [
    { title: 'Ảnh', dataIndex: 'productImageUrl', key: 'image', width: 80, render: (url) => url ? <Image src={url} width={50} height={50} preview={false} /> : <div style={{ width: 50, height: 50, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>N/A</div> },
    { title: 'Sản phẩm', dataIndex: 'productName', key: 'productName', render: (text) => <Text strong>{text}</Text> },
    { title: 'Số lượng', dataIndex: 'quantity', key: 'quantity', width: 80 },
    { title: 'Size', dataIndex: 'size', key: 'size', width: 80 },
    { title: 'Giá', dataIndex: 'price', key: 'price', render: (value) => value ? <Text type="secondary">{value.toLocaleString()} VNĐ</Text> : <Text type="secondary">0 VNĐ</Text>, width: 100 },
    { title: 'Thành tiền', dataIndex: 'itemTotalPrice', key: 'itemTotalPrice', render: (value) => <Text strong>{value?.toLocaleString() || '0'} VNĐ</Text>, width: 120 },
  ];

  const addressColumns = [
    { title: 'Địa chỉ đầy đủ', dataIndex: 'fullAddress', key: 'fullAddress' },
    { title: 'Ghi chú', dataIndex: 'label', key: 'label' },
    {
      title: 'Mặc định',
      key: 'isDefault',
      render: (_, record) => <Tag color={record.isDefault ? 'green' : 'default'}>{record.isDefault ? 'Có' : 'Không'}</Tag>
    },
    {
      title: 'Hành động',
      key: 'actions',
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditTwoTone />} onClick={() => handleEditAddress(record)}>Sửa</Button>
          <Popconfirm
            title="Xác nhận xóa"
            onConfirm={() => handleDeleteAddress(record.id)}
            okText="Xóa" cancelText="Hủy"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>Xóa</Button>
          </Popconfirm>
        </Space>
      )
    },
  ];

  const handleProvinceChange = async (provinceCode) => {
    addressForm.setFieldsValue({ wardCode: undefined });
    setWards([]);
    if (!provinceCode) return;
    try {
      const res = await provinceService.getWardsByProvince(provinceCode);
      setWards(res?.data || res || []);
    } catch (err) {
      message.error('Không tải được danh sách phường/xã');
    }
  };

  const handleAddAddress = () => {
    setCurrentAddress(null);
    addressForm.resetFields();
    setWards([]);
    setAddressModalVisible(true);
  };

  const handleEditAddress = async (address) => {
    setCurrentAddress(address);
    addressForm.setFieldsValue({
      street: address.street,
      provinceCode: address.provinceCode,
      wardCode: address.wardCode,
      label: address.label,
      isDefault: address.isDefault,
    });
    await handleProvinceChange(address.provinceCode);
    setAddressModalVisible(true);
  };

  const onAddressFinish = async (values) => {
    try {
      setLoading(true);
      if (currentAddress) {
        await userService.updateAddress(currentAddress.id, values);
        message.success('Cập nhật địa chỉ thành công!');
      } else {
        await userService.addAddress(values);
        message.success('Thêm địa chỉ thành công!');
      }
      setAddressModalVisible(false);
      loadProfileData(); // TẢI LẠI TOÀN BỘ (bao gồm addresses)
    } catch (error) {
      message.error('Lỗi: ' + (error?.message || 'Vui lòng thử lại'));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    try {
      await userService.deleteAddress(id);
      message.success('Xóa địa chỉ thành công!');
      loadProfileData();
    } catch (error) {
      message.error('Xóa thất bại: ' + (error?.message || ''));
    }
  };
  const renderOrderDetails = () => {
    if (!currentOrder) return null;
    return (
      <Spin spinning={orderLoading}>
        <Row gutter={16}>
          <Col span={12}>
            <Text strong>Mã đơn:</Text> {currentOrder.orderId}
          </Col>
          <Col span={12}>
            <Text strong>Ngày đặt:</Text> {currentOrder.orderDate ? dayjs(currentOrder.orderDate).format('DD/MM/YYYY HH:mm') : ''}
          </Col>
        </Row>
        <Divider />
        <Row gutter={16}>
          <Col span={12}>
            <Text strong>Trạng thái:</Text> <Tag color="blue">{getVietnameseStatus(currentOrder.status)}</Tag>
          </Col>
          <Col span={12}>
            <Text strong>Phương thức thanh toán:</Text> <Tag color="green">{getPaymentMethodDisplay(currentOrder.paymentMethod)}</Tag>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={12}>
            <Text strong>Trạng thái thanh toán:</Text> <Tag color={currentOrder.paymentStatus === 'PAID' ? 'success' : 'warning'}>{currentOrder.paymentStatus === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}</Tag>
          </Col>
          
          <Col span={12}>
            <Text strong>Tổng tiền cần thanh toán:</Text> {currentOrder.totalAmount?.toLocaleString() || 0} VNĐ
          </Col>
        </Row>

        {currentOrder.deliveryAddress && (
          <>
            <Divider />
            <Title level={5}>Thông tin nhận hàng (lúc đặt)</Title>
            <Row gutter={16}>
              <Col span={8}><Text strong>Tên người nhận:</Text> {currentOrder.shippingRecipientName || currentOrder.recipientName}</Col>
              <Col span={8}><Text strong>SĐT:</Text> {currentOrder.shippingPhone || currentOrder.phone}</Col>
              <Col span={8}><Text strong>Địa chỉ:</Text> {currentOrder.deliveryAddress}</Col>
            </Row>
            {currentOrder.notes && <Text type="secondary">Ghi chú: {currentOrder.notes}</Text>}
          </>
        )}

        {currentOrder.items && currentOrder.items.length > 0 && (
          <>
            <Divider />
            <Title level={4}>Chi tiết sản phẩm</Title>
            <Table
              columns={orderItemColumns}
              dataSource={currentOrder.items.map(item => ({ ...item, itemTotalPrice: item.quantity * item.price }))}
              rowKey="orderItemId"
              pagination={false}
              size="small"
            />
          </>
        )}

        {currentOrder.trackingNumber && (
          <>
            <Divider />
            <Title level={5}>Theo dõi vận chuyển</Title>
            <Text strong>Mã vận đơn:</Text> {currentOrder.trackingNumber}
          </>
        )}
      </Spin>
    );
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
        <Card>
          <Title level={3}>Đang tải...</Title>
        </Card>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto', background: '#f5f5f5', minHeight: '100vh' }}>
      <Title level={2} style={{ textAlign: 'center', marginBottom: '24px', color: '#1890ff' }}>Hồ sơ cá nhân</Title>
      <Tabs activeKey={activeKey} onChange={setActiveKey} centered>
        <TabPane tab="Thông tin cá nhân" key="personal">
          <Card style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Row gutter={32}>
              <Col span={8} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '16px' }}>
                <Spin spinning={uploading}>
                  <Avatar
                    size={128}
                    icon={<UserOutlined />}
                    src={avatarUrl || previewUrl}
                    style={{ background: 'linear-gradient(135deg, #1890ff, #40a9ff)', border: '4px solid #fff', boxShadow: '0 4px 8px rgba(0,0,0,0.1)' }}
                  >
                    {(!avatarUrl && !previewUrl) ? <CameraOutlined style={{ fontSize: 32 }} /> : null}
                  </Avatar>
                </Spin>

                <Tooltip title={uploading ? 'Đang upload...' : 'Chọn ảnh mới (JPG/PNG/WebP, <2MB)'}>
                  <Button type="dashed" icon={<CameraOutlined />} onClick={triggerAvatarUpload} disabled={uploading} loading={uploading} style={{ marginTop: 16, width: '100%', borderRadius: '8px' }}>
                    {uploading ? 'Đang upload...' : 'Thay đổi ảnh'}
                  </Button>
                </Tooltip>
                <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} disabled={uploading} style={{ display: 'none' }} />
              </Col>

              <Col span={16}>
                <Form form={personalForm} layout="vertical" onFinish={onPersonalFinish} style={{ background: '#fff', padding: '16px', borderRadius: '8px' }}>
                  <Form.Item label="Họ tên" name="username">
                    <Input disabled={!isEditing} suffix={!isEditing ? <EditOutlined onClick={() => setIsEditing(true)} style={{ color: '#1890ff', cursor: 'pointer', marginRight: 8 }} /> : null} />
                  </Form.Item>

                  <Form.Item label="Email" name="email">
                    <Input disabled suffix={<LockOutlined style={{ color: '#faad14' }} />} />
                  </Form.Item>

                  <Form.Item label="Số điện thoại" name="phone">
                    <Input disabled={!isEditing} suffix={!isEditing ? <EditOutlined onClick={() => setIsEditing(true)} style={{ color: '#1890ff', cursor: 'pointer', marginRight: 8 }} /> : null} />
                  </Form.Item>

                  <Form.Item label="Ngày sinh" name="birthday">
                    <DatePicker disabled={!isEditing} style={{ width: '100%' }} suffixIcon={!isEditing ? <EditOutlined onClick={() => setIsEditing(true)} style={{ color: '#1890ff', cursor: 'pointer' }} /> : <CalendarOutlined />} />
                  </Form.Item>

                  {isEditing && (
                    <Form.Item>
                      <Button type="primary" htmlType="submit" icon={<SaveOutlined />} style={{ borderRadius: '8px' }}>Lưu thay đổi</Button>
                      <Button onClick={() => setIsEditing(false)} icon={<CloseOutlined />} style={{ marginLeft: 8, borderRadius: '8px' }}>Hủy</Button>
                    </Form.Item>
                  )}
                </Form>
              </Col>
            </Row>
          </Card>
        </TabPane>

        <TabPane tab="Lịch sử đơn hàng" key="orders">
          <Card style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Table columns={orderColumns} dataSource={orders} rowKey="orderId" pagination={{ pageSize: 10 }} loading={loading} locale={{ emptyText: 'Chưa có đơn hàng nào' }} style={{ background: '#fff', borderRadius: '8px' }} />

            <Modal title="Chi tiết đơn hàng" open={orderModalVisible} onCancel={() => setOrderModalVisible(false)} footer={null} width={1000} style={{ top: 20 }}>
              {renderOrderDetails()}
            </Modal>
          </Card>
        </TabPane>

        <TabPane tab="Địa chỉ giao hàng" key="addresses">
          <Card style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Popconfirm title="Xác nhận thêm" description="Bạn muốn thêm địa chỉ mới?" onConfirm={handleAddAddress} okText="Thêm" cancelText="Hủy" icon={<ExclamationCircleOutlined style={{ color: 'green' }} />}>
              <Button type="primary" icon={<PlusOutlined />} style={{ marginBottom: 16, borderRadius: '8px' }}>Thêm địa chỉ mới</Button>
            </Popconfirm>

            <Table columns={addressColumns} dataSource={addresses} rowKey="id" pagination={{ pageSize: 5 }} loading={loading} locale={{ emptyText: 'Chưa có địa chỉ nào. Thêm ngay!' }} style={{ background: '#fff', borderRadius: '8px' }} />

            <Modal title={currentAddress ? 'Sửa địa chỉ' : 'Thêm địa chỉ mới'} open={addressModalVisible} onCancel={() => setAddressModalVisible(false)} footer={null} width={600} style={{ top: 20 }}>
              <Form form={addressForm} layout="vertical" onFinish={onAddressFinish} style={{ padding: '16px' }}>
                <Form.Item name="street" label="Địa chỉ chi tiết" rules={[{ required: true, message: 'Nhập địa chỉ!' }]}>
                  <Input placeholder="Số nhà, đường..." />
                </Form.Item>

                <Form.Item name="provinceCode" label="Tỉnh/TP" rules={[{ required: true, message: 'Chọn tỉnh!' }]}>
                  <Select placeholder="Chọn tỉnh/thành phố" onChange={handleProvinceChange} showSearch optionFilterProp="children" style={{ width: '100%' }}>
                    {provinces.map((province) => (
                      <Option key={province.code} value={province.code}>{province.name}</Option>
                    ))}
                  </Select>
                </Form.Item>

                {/* 👈 REMOVED: districtCode Form.Item - No longer needed */}

                <Form.Item name="wardCode" label="Phường/Xã" rules={[{ required: true, message: 'Chọn phường!' }]}>
                  <Select placeholder="Chọn phường/xã" showSearch optionFilterProp="children" disabled={!wards.length} style={{ width: '100%' }}>
                    {wards.map((ward) => (
                      <Option key={ward.code} value={ward.code}>{ward.name}</Option>
                    ))}
                  </Select>
                </Form.Item>

                <Form.Item name="label" label="Ghi chú">
                  <Input placeholder="e.g., Nhà riêng" />
                </Form.Item>

                <Form.Item name="isDefault" valuePropName="checked" label="Địa chỉ mặc định">
                  <Checkbox />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" loading={loading} style={{ borderRadius: '8px' }}>{currentAddress ? 'Cập nhật' : 'Thêm'}</Button>
                  <Button onClick={() => setAddressModalVisible(false)} style={{ marginLeft: 8, borderRadius: '8px' }}>Hủy</Button>
                </Form.Item>
              </Form>
            </Modal>
          </Card>
        </TabPane>

        <TabPane tab="Bảo mật" key="security">
          <Card title="Đổi mật khẩu" style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Form form={passwordForm} layout="vertical" onFinish={onPasswordFinish}>
              <Form.Item name="oldPassword" label="Mật khẩu cũ" rules={[{ required: true, message: 'Nhập mật khẩu cũ!' }]}>
                <Input.Password placeholder="Nhập mật khẩu cũ" />
              </Form.Item>

              <Form.Item name="newPassword" label="Mật khẩu mới" rules={[{ required: true, message: 'Nhập mật khẩu mới!' }]}>
                <Input.Password placeholder="Nhập mật khẩu mới " />
              </Form.Item>

              <Form.Item name="confirmPassword" label="Xác nhận mật khẩu mới" dependencies={["newPassword"]} rules={[{ required: true, message: 'Xác nhận mật khẩu mới!' }, ({ getFieldValue }) => ({ validator(_, value) { if (!value || getFieldValue('newPassword') === value) { return Promise.resolve(); } return Promise.reject(new Error('Mật khẩu xác nhận không khớp!')); }, }), ]}>
                <Input.Password placeholder="Xác nhận mật khẩu mới" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" style={{ borderRadius: '8px' }}>Đổi mật khẩu</Button>
              </Form.Item>
            </Form>
          </Card>

          <Divider />

          {/* <Card style={{ borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <Button type="primary" danger icon={<LogoutOutlined />} onClick={handleLogoutAll} block style={{ maxWidth: 300, borderRadius: '8px' }}>Đăng xuất tất cả thiết bị</Button>
            <Button type="link" onClick={() => setIsModalVisible(true)} icon={<MailOutlined />} style={{ marginLeft: 8 }}>Quên mật khẩu?</Button>
          </Card> */}

          {/* <Modal title="Quên mật khẩu" open={isModalVisible} onCancel={() => setIsModalVisible(false)} footer={null}>
            <Form form={forgotForm} layout="vertical" onFinish={handleForgotPassword}>
              <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email', message: 'Nhập email hợp lệ!' }]}>
                <Input placeholder="Nhập email của bạn" />
              </Form.Item>

              <Form.Item>
                <Button type="primary" htmlType="submit" style={{ borderRadius: '8px' }}>Gửi email reset</Button>
                <Button onClick={() => setIsModalVisible(false)} style={{ marginLeft: 8, borderRadius: '8px' }}>Hủy</Button>
              </Form.Item>
            </Form>
          </Modal> */}
        </TabPane>
      </Tabs>
    </div>
  );
};

export default ProfilePage;