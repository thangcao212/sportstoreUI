import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Row, Col, message, Spin, Table, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import orderService from '../api/orderService';
import locationService from '../api/locationService';
import cartService from '../api/cartService';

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
        const provinceRes = await locationService.getAllProvinces();
        setProvinces(provinceRes.data || []);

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
        const res = await locationService.getDistrictsByProvince(provinceCode);
        setDistricts(res.data || []);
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
        const res = await locationService.getWardsByDistrict(districtCode);
        setWards(res.data || []);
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
        shippingRecipientName: values.recipientName,
        shippingPhone: values.phone,
        shippingStreet: values.street,
        provinceCode: values.provinceCode,
        districtCode: values.districtCode,
        wardCode: values.wardCode,
        notes: values.notes,
        paymentMethod: values.paymentMethod,
      };
      const res = await orderService.createOrderFromCart(payload);
      message.success(res.message || 'Đặt hàng thành công!');
      navigate('/profile');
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
    },
    {
      title: 'Size',
      dataIndex: 'size',
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      render: (value) => `${value.toLocaleString()} đ`,
    },
    {
      title: 'Thành tiền',
      dataIndex: 'itemTotalPrice',
      render: (value) => `${value.toLocaleString()} đ`,
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={24}>
        {/* Cột trái: Form đặt hàng */}
        <Col xs={24} md={16}>
          <Card title={<Title level={4}>Thông tin đặt hàng</Title>} bordered={false}>
            <Spin spinning={loading}>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{ paymentMethod: 'COD' }}
              >
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item
                      label="Họ tên người nhận"
                      name="recipientName"
                      rules={[{ required: true, message: 'Vui lòng nhập họ tên người nhận' }]}
                    >
                      <Input placeholder="Nhập họ tên" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item
                      label="Số điện thoại"
                      name="phone"
                      rules={[
                        { required: true, message: 'Vui lòng nhập số điện thoại' },
                        { pattern: /^[0-9]{10,11}$/, message: 'Số điện thoại không hợp lệ' },
                      ]}
                    >
                      <Input placeholder="Nhập số điện thoại" />
                    </Form.Item>
                  </Col>
                </Row>

                <Form.Item
                  label="Địa chỉ"
                  name="street"
                  rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}
                >
                  <Input placeholder="Nhập số nhà, tên đường" />
                </Form.Item>

                <Row gutter={16}>
                  <Col xs={24} md={8}>
                    <Form.Item
                      label="Tỉnh/Thành phố"
                      name="provinceCode"
                      rules={[{ required: true, message: 'Vui lòng chọn tỉnh/thành phố' }]}
                    >
                      <Select
                        placeholder="Chọn tỉnh/thành phố"
                        onChange={handleProvinceChange}
                        showSearch
                        optionFilterProp="children"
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
                      label="Quận/Huyện"
                      name="districtCode"
                      rules={[{ required: true, message: 'Vui lòng chọn quận/huyện' }]}
                    >
                      <Select
                        placeholder="Chọn quận/huyện"
                        onChange={handleDistrictChange}
                        showSearch
                        optionFilterProp="children"
                        disabled={!districts.length}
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
                      label="Xã/Phường"
                      name="wardCode"
                      rules={[{ required: true, message: 'Vui lòng chọn xã/phường' }]}
                    >
                      <Select
                        placeholder="Chọn xã/phường"
                        showSearch
                        optionFilterProp="children"
                        disabled={!wards.length}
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

                <Form.Item
                  label="Phương thức thanh toán"
                  name="paymentMethod"
                  rules={[{ required: true, message: 'Vui lòng chọn phương thức thanh toán' }]}
                >
                  <Select placeholder="Chọn phương thức thanh toán">
                    <Option value="COD">Thanh toán khi nhận hàng (COD)</Option>
                    {/* <Option value="BANK_TRANSFER">Chuyển khoản ngân hàng</Option>
                    <Option value="CREDIT_CARD">Thẻ tín dụng</Option> */}
                  </Select>
                </Form.Item>

                <Form.Item label="Ghi chú" name="notes">
                  <Input.TextArea rows={4} placeholder="Ghi chú cho đơn hàng (nếu có)" />
                </Form.Item>

                <Form.Item>
                  <Button type="primary" htmlType="submit" block loading={loading}>
                    Đặt hàng
                  </Button>
                </Form.Item>
              </Form>
            </Spin>
          </Card>
        </Col>

        {/* Cột phải: Tóm tắt giỏ hàng */}
        <Col xs={24} md={8}>
          <Card title={<Title level={4}>Tóm tắt đơn hàng</Title>} bordered={false}>
            {cart.items.length === 0 ? (
              <Text type="secondary">Giỏ hàng trống</Text>
            ) : (
              <>
                <Table
                  rowKey="cartItemId"
                  dataSource={cart.items}
                  columns={columns}
                  pagination={false}
                  size="small"
                />
                <hr style={{ margin: '16px 0' }} />
                <Text strong>
                  Tổng cộng: <span style={{ float: 'right' }}>{cart.totalPrice.toLocaleString()} đ</span>
                </Text>
              </>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CheckoutPage;