import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Row, Col, message, Spin, Table, Typography, Divider, Alert } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ShoppingCartOutlined, UserOutlined, EnvironmentOutlined, CreditCardOutlined, HomeOutlined , PhoneOutlined} from '@ant-design/icons';
import orderService from '../api/orderService';
import cartService from '../api/cartService';
import provinceService from '../api/provinceService';

const { Option } = Select;
const { Title, Text } = Typography;

const CheckoutPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 });
  const navigate = useNavigate();

  // Lấy danh sách tỉnh/thành và giỏ hàng khi component mount
  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        // Lấy danh sách tỉnh/thành
        const provinceRes = await provinceService.getAllProvinces();
        setProvinces(provinceRes || []);

        // Lấy giỏ hàng
        const cartRes = await cartService.getCart();
        setCart(cartRes.data || { items: [], totalItems: 0, totalPrice: 0 });
      } catch (err) {
        message.error(err.message || 'Không thể tải dữ liệu ban đầu');
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  // Lấy danh sách quận/huyện khi chọn tỉnh/thành
  const handleProvinceChange = async (provinceCode) => {
    form.setFieldsValue({ districtCode: undefined, wardCode: undefined });
    setDistricts([]);
    setWards([]);
    if (provinceCode) {
      try {
        const res = await provinceService.getDistrictsByProvince(provinceCode);
        setDistricts(res || []);
      } catch (err) {
        message.error(err.message || 'Không thể tải danh sách quận/huyện');
      }
    }
  };

  // Lấy danh sách xã/phường khi chọn quận/huyện
  const handleDistrictChange = async (districtCode) => {
    form.setFieldsValue({ wardCode: undefined });
    setWards([]);
    if (districtCode) {
      try {
        const res = await provinceService.getWardsByDistrict(districtCode);
        setWards(res || []);
      } catch (err) {
        message.error(err.message || 'Không thể tải danh sách xã/phường');
      }
    }
  };

  // Gửi yêu cầu tạo đơn hàng
  const handleSubmit = async (values) => {
    if (cart.items.length === 0) {
      message.error('Giỏ hàng trống, vui lòng thêm sản phẩm trước khi đặt hàng');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        recipientName: values.recipientName,
        phone: values.phone,
        street: values.street,
        provinceCode: values.provinceCode,
        districtCode: values.districtCode,
        wardCode: values.wardCode,
        notes: values.notes,
        paymentMethod: values.paymentMethod,
      };

      const res = await orderService.createOrderFromCart(payload);
      const orderId = res.orderId;

      if (payload.paymentMethod === 'COD') {
        message.success('Đặt hàng COD thành công! Chờ giao hàng để thanh toán.');
        navigate(`/order-confirmation/${orderId}`);
      } else if (payload.paymentMethod === 'SEPAY') {
        message.info('Đã tạo đơn hàng. Vui lòng thanh toán qua chuyển khoản.');
        navigate(`/payment/${orderId}`);
      }
    } catch (err) {
      message.error(err.message || 'Không thể tạo đơn hàng');
    } finally {
      setLoading(false);
    }
  };

  // Cột cho bảng tóm tắt giỏ hàng
  const columns = [
    {
      title: 'Sản phẩm',
      dataIndex: 'productName',
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      width: 80,
    },
    {
      title: 'Size',
      dataIndex: 'size',
      width: 80,
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      render: (value) => <Text type="secondary">{value.toLocaleString()} đ</Text>,
      width: 100,
    },
    {
      title: 'Thành tiền',
      dataIndex: 'itemTotalPrice',
      render: (value) => <Text strong>{value.toLocaleString()} đ</Text>,
      width: 120,
    },
  ];

  if (loading && provinces.length === 0) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: '32px', color: '#1890ff' }}>
          <ShoppingCartOutlined style={{ marginRight: '8px' }} />
          Hoàn tất đơn hàng
        </Title>

        <Row gutter={[32, 32]}>
          {/* Cột trái: Form đặt hàng */}
          <Col xs={24} lg={16}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <UserOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                  <Text strong>Thông tin giao hàng</Text>
                </div>
              } 
              style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              bodyStyle={{ padding: '24px' }}
            >
              <Spin spinning={loading}>
                <Form
                  form={form}
                  layout="vertical"
                  onFinish={handleSubmit}
                  initialValues={{ paymentMethod: 'COD' }}
                >
                  <Row gutter={[16, 16]}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        label={
                          <span>
                            <UserOutlined style={{ marginRight: '4px' }} />
                            Họ tên người nhận
                          </span>
                        }
                        name="recipientName"
                        rules={[{ required: true, message: 'Vui lòng nhập họ tên người nhận' }]}
                      >
                        <Input placeholder="Nhập họ tên đầy đủ" size="large" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        label={
                          <span>
                            <PhoneOutlined style={{ marginRight: '4px' }} /> {/* Giả sử import PhoneOutlined */}
                            Số điện thoại
                          </span>
                        }
                        name="phone"
                        rules={[
                          { required: true, message: 'Vui lòng nhập số điện thoại' },
                          { pattern: /^[0-9]{10,11}$/, message: 'Số điện thoại không hợp lệ' },
                        ]}
                      >
                        <Input placeholder="Nhập số điện thoại" size="large" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item
                    label={
                      <span>
                        <EnvironmentOutlined style={{ marginRight: '4px' }} />
                        Địa chỉ chi tiết
                      </span>
                    }
                    name="street"
                    rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                  >
                    <Input.TextArea rows={2} placeholder="Số nhà, tên đường,..." size="large" />
                  </Form.Item>

                  <Row gutter={[16, 16]}>
                    <Col xs={24} md={8}>
                      <Form.Item
                        label={
                          <span>
                            <EnvironmentOutlined style={{ marginRight: '4px' }} />
                            Tỉnh/Thành phố
                          </span>
                        }
                        name="provinceCode"
                        rules={[{ required: true, message: 'Vui lòng chọn tỉnh/thành phố' }]}
                      >
                        <Select
                          placeholder="Chọn tỉnh/thành phố"
                          onChange={handleProvinceChange}
                          showSearch
                          optionFilterProp="children"
                          size="large"
                        >
                          {provinces.map((province) => (
                            <Option key={province.code} value={province.code}>
                              {province.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item
                        label={
                          <span>
                            <EnvironmentOutlined style={{ marginRight: '4px' }} />
                            Quận/Huyện
                          </span>
                        }
                        name="districtCode"
                        rules={[{ required: true, message: 'Vui lòng chọn quận/huyện' }]}
                      >
                        <Select
                          placeholder="Chọn quận/huyện"
                          onChange={handleDistrictChange}
                          showSearch
                          optionFilterProp="children"
                          disabled={!districts.length}
                          size="large"
                        >
                          {districts.map((district) => (
                            <Option key={district.code} value={district.code}>
                              {district.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} md={8}>
                      <Form.Item
                        label={
                          <span>
                            <EnvironmentOutlined style={{ marginRight: '4px' }} />
                            Xã/Phường
                          </span>
                        }
                        name="wardCode"
                        rules={[{ required: true, message: 'Vui lòng chọn xã/phường' }]}
                      >
                        <Select
                          placeholder="Chọn xã/phường"
                          showSearch
                          optionFilterProp="children"
                          disabled={!wards.length}
                          size="large"
                        >
                          {wards.map((ward) => (
                            <Option key={ward.code} value={ward.code}>
                              {ward.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>

                  <Divider />

                  <Form.Item
                    label={
                      <span>
                        <CreditCardOutlined style={{ marginRight: '4px' }} />
                        Phương thức thanh toán
                      </span>
                    }
                    name="paymentMethod"
                    rules={[{ required: true, message: 'Vui lòng chọn phương thức thanh toán' }]}
                  >
                    <Select placeholder="Chọn phương thức thanh toán" size="large">
                      <Option value="COD">
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CreditCardOutlined style={{ marginRight: '8px', color: '#faad14' }} />
                          Thanh toán khi nhận hàng (COD)
                        </div>
                      </Option>
                      <Option value="SEPAY">
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <CreditCardOutlined style={{ marginRight: '8px', color: '#52c41a' }} />
                          Chuyển khoản ngân hàng (SEPAY)
                        </div>
                      </Option>
                    </Select>
                  </Form.Item>

                  <Form.Item label={
                    <span>
                      <HomeOutlined style={{ marginRight: '4px' }} />
                      Ghi chú
                    </span>
                  }>
                    <Input.TextArea rows={3} placeholder="Ghi chú cho đơn hàng (nếu có)" size="large" />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button 
                      type="primary" 
                      htmlType="submit" 
                      block 
                      size="large"
                      loading={loading}
                      style={{ 
                        height: '50px', 
                        fontSize: '16px', 
                        borderRadius: '6px',
                        backgroundColor: '#1890ff',
                        borderColor: '#1890ff'
                      }}
                    >
                      <ShoppingCartOutlined style={{ marginRight: '8px' }} />
                      Đặt hàng ngay
                    </Button>
                  </Form.Item>
                </Form>
              </Spin>
            </Card>
          </Col>

          {/* Cột phải: Tóm tắt giỏ hàng */}
          <Col xs={24} lg={8}>
            <Card 
              title={
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <ShoppingCartOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                  <Text strong>Tóm tắt đơn hàng</Text>
                </div>
              } 
              style={{ borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              bodyStyle={{ padding: '24px' }}
            >
              {cart.items.length === 0 ? (
                <Alert
                  message="Giỏ hàng trống"
                  description="Vui lòng thêm sản phẩm vào giỏ hàng trước khi đặt hàng."
                  type="warning"
                  showIcon
                />
              ) : (
                <>
                  <Table
                    rowKey="cartItemId"
                    dataSource={cart.items}
                    columns={columns}
                    pagination={false}
                    size="small"
                    style={{ marginBottom: '16px' }}
                  />
                  <Divider style={{ margin: '16px 0' }} />
                  <div style={{ textAlign: 'right' }}>
                    <Text strong style={{ fontSize: '18px', color: '#262626' }}>
                      Tổng tiền: <span style={{ color: '#ff4d4f' }}>{cart.totalPrice.toLocaleString()} đ</span>
                    </Text>
                  </div>
                </>
              )}
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default CheckoutPage;