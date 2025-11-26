// === THAY THẾ TOÀN BỘ FILE CheckoutPage.jsx ===
// src/pages/CheckoutPage.jsx (Updated - 2-level address: province → ward direct)
import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Row, Col, message, Spin, Table, Typography, Divider, Alert, Modal, Tag, Space } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ShoppingCartOutlined, UserOutlined, EnvironmentOutlined, CreditCardOutlined, HomeOutlined, PhoneOutlined, PlusOutlined, TagOutlined, EyeOutlined } from '@ant-design/icons';
import orderService from '../api/orderService';
import cartService from '../api/cartService';
import provinceService from '../api/provinceService';
import userService from '../api/userService';
import couponService from '../api/couponService';

const { Option } = Select;
const { Title, Text } = Typography;

const CheckoutPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 });
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [shippingFee, setShippingFee] = useState(0);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [validCoupons, setValidCoupons] = useState([]);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const provinceRes = await provinceService.getAllProvinces();
        setProvinces(provinceRes || []);

        const cartRes = await cartService.getCart();
        setCart(cartRes.data || { items: [], totalItems: 0, totalPrice: 0 });

        const addressesRes = await userService.getAddresses();
        setAddresses(addressesRes.data || []);

        if (cartRes.data?.totalPrice > 0) {
          const couponsRes = await couponService.getValidCoupons(cartRes.data.totalPrice);
          setValidCoupons(couponsRes || []);
        }
      } catch (err) {
        message.error(err.message || 'Không thể tải dữ liệu ban đầu');
      } finally {
        setLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  const handleProvinceChange = async (provinceCode) => {
    form.setFieldsValue({ wardCode: undefined });
    setWards([]);
    if (provinceCode) {
      try {
        const res = await provinceService.getWardsByProvince(provinceCode);
        setWards(res || []);
        const fee = (provinceCode >= 1 && provinceCode <= 10) ? 20000 : 30000;
        setShippingFee(fee);
        const newTotalForCoupon = cart.totalPrice + fee;
        const couponsRes = await couponService.getValidCoupons(newTotalForCoupon);
        setValidCoupons(couponsRes || []);
      } catch (err) {
        message.error(err.message || 'Không thể tải danh sách xã/phường');
      }
    } else {
      setShippingFee(0);
    }
  };

  const handleAddressSelect = async (selected) => {
    const addressId = selected ? selected : null;
    setSelectedAddressId(addressId);
    setShowNewAddressForm(false);
    if (addressId) {
      const selectedAddress = addresses.find(addr => addr.id === addressId);
      if (selectedAddress) {
        form.setFieldsValue({
          street: selectedAddress.street,
          provinceCode: selectedAddress.provinceCode,
          wardCode: selectedAddress.wardCode,
        });
        await handleProvinceChange(selectedAddress.provinceCode);
        setShippingFee((selectedAddress.provinceCode >= 1 && selectedAddress.provinceCode <= 10) ? 20000 : 30000);
      }
    } else {
      form.resetFields(['street', 'provinceCode', 'wardCode']);
      setWards([]);
      setShippingFee(0);
    }
  };

  const handleAddNewAddress = () => {
    setShowNewAddressForm(!showNewAddressForm);
    if (!showNewAddressForm) {
      setSelectedAddressId(null);
      form.resetFields(['street', 'provinceCode', 'wardCode']);
      setWards([]);
      setShippingFee(0);
    }
  };

  const handleApplyCoupon = async (code) => {
    if (appliedCoupon && appliedCoupon.code === code) {
      message.warning('Mã này đã được áp dụng');
      return;
    }

    try {
      const totalForApply = cart.totalPrice + shippingFee;
      const discount = await couponService.applyCoupon(code, totalForApply);

      // Tìm thông tin đầy đủ của coupon để hiển thị CAP
      const fullCoupon = validCoupons.find(c => c.code === code) || 
                        (await couponService.getCouponByCode(code));

      setAppliedCoupon({
        code,
        discount,
        type: fullCoupon.type,
        discountPercentage: fullCoupon.discountPercentage,
        discountAmount: fullCoupon.discountAmount,
        maxDiscountAmount: fullCoupon.maxDiscountAmount,
        maxApplicableOrderValue: fullCoupon.maxApplicableOrderValue,
      });

      setDiscountAmount(discount);
      form.setFieldsValue({ couponCode: '' });
      message.success(`Đã áp dụng mã ${code} thành công!`);
    } catch (err) {
      message.error(err.message || 'Mã giảm giá không hợp lệ hoặc đã hết lượt sử dụng');
    }
  };

  const handleRemoveCoupon = () => {
    if (appliedCoupon) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      message.info(`Đã bỏ ${appliedCoupon.code}`);
    }
  };

  const handleViewCoupons = () => {
    setShowCouponModal(true);
  };

  const handleSelectCoupon = (coupon) => {
    form.setFieldsValue({ couponCode: coupon.code });
    setShowCouponModal(false);
    handleApplyCoupon(coupon.code);
  };

  const handleSubmit = async (values) => {
  if (cart.items.length === 0) {
    message.error('Giỏ hàng trống, vui lòng thêm sản phẩm trước khi đặt hàng');
    return;
  }

  setLoading(true);
  try {
    // XÂY DỰNG PAYLOAD THÔNG MINH
    const payload = {
      recipientName: values.recipientName,
      phone: values.phone,
      notes: values.notes || '',
      paymentMethod: values.paymentMethod,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
    };

    // TRƯỜNG HỢP 1: DÙNG ĐỊA CHỈ CÓ SẴN → CHỈ GỬI addressId
    if (selectedAddressId) {
      payload.addressId = selectedAddressId;
      // KHÔNG GỬI street, provinceCode, wardCode → backend sẽ bỏ qua validate 3 field này
    } 
    // TRƯỜNG HỢP 2: THÊM ĐỊA CHỈ MỚI → GỬI 3 FIELD BẮT BUỘC
    else {
      payload.street = values.street;
      payload.provinceCode = values.provinceCode;
      payload.wardCode = values.wardCode;
    }

    console.log("Gửi order payload:", payload); // CHECK LOG NÀY TRONG F12 → PHẢI CHỈ CÓ addressId HOẶC 3 field kia

    const res = await orderService.createOrderFromCart(payload);

    const orderId = res.orderId || res.data?.orderId;

    if (values.paymentMethod === 'COD') {
      message.success('Đặt hàng COD thành công! Chờ giao hàng để thanh toán.');
      navigate(`/order-confirmation/${orderId}`);
    } else if (values.paymentMethod === 'SEPAY') {
      message.info('Đã tạo đơn hàng. Vui lòng thanh toán qua chuyển khoản.');
      navigate(`/payment/${orderId}`);
    }
  } catch (err) {
    console.error("Lỗi đặt hàng:", err);
    message.error(err?.message || 'Không thể tạo đơn hàng');
  } finally {
    setLoading(false);
  }
};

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

  // Cột coupon modal với hiển thị đẹp hơn
  const couponColumns = [
    { 
      title: 'Mã', 
      dataIndex: 'code', 
      key: 'code',
      render: (code) => <Tag color="volcano" style={{ fontWeight: 'bold' }}>{code}</Tag>
    },
    { 
      title: 'Mô tả', 
      dataIndex: 'description', 
      key: 'description',
      ellipsis: true,
    },
    {
      title: 'Giảm giá',
      key: 'discount',
      width: 220,
      render: (_, record) => {
        if (record.type === 'FIXED') {
          return (
            <div>
              <Tag color="green" style={{ fontSize: '14px', padding: '4px 8px' }}>
                Giảm {record.discountAmount?.toLocaleString()}₫
              </Tag>
            </div>
          );
        }

        // PERCENTAGE + có CAP
        return (
          <div>
            <Tag color="red" style={{ fontSize: '14px', padding: '4px 8px' }}>
              Giảm {record.discountPercentage}%
            </Tag>
            {record.maxDiscountAmount && (
              <div style={{ marginTop: 4 }}>
                <Tag color="orange">
                  Tối đa {record.maxDiscountAmount.toLocaleString()}₫
                </Tag>
              </div>
            )}
            {record.maxApplicableOrderValue && (
              <div style={{ marginTop: 4, fontSize: '12px', color: '#666' }}>
                Chỉ áp dụng cho đơn ≤ {record.maxApplicableOrderValue.toLocaleString()}₫
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Đơn tối thiểu',
      dataIndex: 'minOrderValue',
      render: (v) => <Text type="secondary">{v?.toLocaleString()}₫</Text>,
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Button 
          type="primary" 
          size="small" 
          onClick={() => handleSelectCoupon(record)}
          disabled={appliedCoupon?.code === record.code}
        >
          {appliedCoupon?.code === record.code ? 'Đã áp dụng' : 'Áp dụng'}
        </Button>
      ),
    },
  ];

  const previewTotal = Math.max(0, cart.totalPrice + shippingFee - discountAmount);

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
                            <PhoneOutlined style={{ marginRight: '4px' }} />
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

                  <Form.Item label="Chọn địa chỉ đã lưu">
                    <Select
                      placeholder="Chọn địa chỉ giao hàng đã lưu"
                      onChange={handleAddressSelect}
                      style={{ width: '100%' }}
                      size="large"
                      allowClear
                    >
                      {addresses.map((address) => (
                        <Option key={address.id} value={address.id}>
                          {address.fullAddress} {address.label ? `(${address.label})` : ''} {address.isDefault && '(Mặc định)'}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  {!selectedAddressId && (
                    <Button type="dashed" icon={<PlusOutlined />} onClick={handleAddNewAddress} block style={{ marginBottom: 16 }}>
                      Thêm địa chỉ mới
                    </Button>
                  )}

                  {!selectedAddressId && (
                    <>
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
                        <Col xs={24} md={12}>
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
                        <Col xs={24} md={12}>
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
                    </>
                  )}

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
                          Chuyển khoản ngân hàng qua ngân hàng
                        </div>
                      </Option>
                    </Select>
                  </Form.Item>

                  <Form.Item name="notes" label={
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
                      Đặt hàng ngay ({previewTotal.toLocaleString()} đ)
                    </Button>
                  </Form.Item>
                </Form>
              </Spin>
            </Card>
          </Col>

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

                  <div style={{ marginBottom: 16 }}>
                    <Text strong>Mã giảm giá <TagOutlined style={{ marginLeft: 4 }} /></Text>
                    <Form.Item name="couponCode" style={{ marginBottom: 8 }}>
                      <Input 
                        placeholder="Nhập mã giảm giá" 
                        prefix={<TagOutlined />} 
                        style={{ flex: 1 }}
                      />
                    </Form.Item>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button 
                        type="primary" 
                        onClick={() => {
                          const code = form.getFieldValue('couponCode');
                          if (code) {
                            handleApplyCoupon(code);
                          } else {
                            message.warning('Vui lòng nhập mã giảm giá');
                          }
                        }}
                        loading={loading}
                      >
                        Áp dụng mã
                      </Button>
                      <Button 
                        icon={<EyeOutlined />} 
                        onClick={handleViewCoupons}
                        type="dashed"
                        size="middle"
                      >
                        Xem mã
                      </Button>
                    </div>

                    {/* Hiển thị coupon đã áp dụng với thông tin đầy đủ */}
                    {appliedCoupon && (
                      <div style={{ marginTop: 12, padding: '12px', backgroundColor: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: '8px' }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Space>
                              <Tag color="green" icon={<TagOutlined />}>
                                ĐÃ ÁP DỤNG
                              </Tag>
                              <Text strong style={{ fontSize: '16px', color: '#52c41a' }}>
                                {appliedCoupon.code}
                              </Text>
                            </Space>
                            <Button size="small" danger onClick={handleRemoveCoupon}>
                              Bỏ
                            </Button>
                          </div>

                          {/* Hiển thị chi tiết giảm giá */}
                          {appliedCoupon.type === 'FIXED' ? (
                            <Text strong style={{ color: '#52c41a', fontSize: '18px' }}>
                              -{appliedCoupon.discount?.toLocaleString()}₫
                            </Text>
                          ) : (
                            <div>
                              <Text strong style={{ color: '#52c41a', fontSize: '18px' }}>
                                -{appliedCoupon.discount?.toLocaleString()}₫
                              </Text>
                              <div style={{ fontSize: '13px', color: '#666', marginTop: 4 }}>
                                Giảm {appliedCoupon.discountPercentage}% 
                                {appliedCoupon.maxDiscountAmount && 
                                  ` • Tối đa ${appliedCoupon.maxDiscountAmount.toLocaleString()}₫`
                                }
                                {appliedCoupon.maxApplicableOrderValue && 
                                  ` • Chỉ áp dụng cho đơn ≤ ${appliedCoupon.maxApplicableOrderValue.toLocaleString()}₫`
                                }
                              </div>
                            </div>
                          )}
                        </Space>
                      </div>
                    )}
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
                      <Text>Tạm tính (items):</Text>
                      <Text strong>{cart.totalPrice.toLocaleString()} đ</Text>
                    </div>
                    <div style={{ marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
                      <Text>Phí ship:</Text>
                      <Text strong>{shippingFee.toLocaleString()} đ</Text>
                    </div>
                    {appliedCoupon && (
                      <div style={{ marginBottom: 4, display: 'flex', justifyContent: 'space-between', color: '#52c41a' }}>
                        <Text>Giảm {appliedCoupon.code}:</Text>
                        <Text strong>-{appliedCoupon.discount?.toLocaleString()} đ</Text>
                      </div>
                    )}
                    <Divider style={{ margin: '8px 0' }} />
                    <div style={{ fontSize: '18px', color: '#262626', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                      <Text>Tổng tiền:</Text>
                      <span style={{ color: '#ff4d4f' }}>{previewTotal.toLocaleString()} đ</span>
                    </div>
                    <small style={{ color: '#999', fontSize: '12px' }}>Tổng có thể thay đổi nếu có khuyến mãi khác</small>
                  </div>
                </>
              )}
            </Card>
          </Col>
        </Row>

        <Modal
          title="Mã giảm giá có thể áp dụng"
          open={showCouponModal}
          onCancel={() => setShowCouponModal(false)}
          footer={null}
          width={800}
        >
          <Table
            columns={couponColumns}
            dataSource={validCoupons}
            rowKey="id"
            pagination={false}
            size="small"
          />
        </Modal>
      </div>
    </div>
  );
};

export default CheckoutPage;