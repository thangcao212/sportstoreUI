// === THAY THẾ TOÀN BỘ FILE CheckoutPage.jsx ===
// src/pages/CheckoutPage.jsx (FINAL VERSION - Full Featured + Tiếng Việt Chuẩn)
import React, { useState, useEffect, useMemo } from 'react';
import {
  Form, Input, Select, Button, Card, Row, Col, message, Spin,
  Typography, Divider, Alert, Modal, Tag, Space, Tooltip, Image,
  Table, Tabs, List, Popover
} from 'antd';
import {
  ShoppingCartOutlined, UserOutlined, EnvironmentOutlined, CreditCardOutlined,
  HomeOutlined, PhoneOutlined, PlusOutlined, TagOutlined, EyeOutlined,
  InfoCircleOutlined, CheckCircleOutlined, CloseCircleOutlined,
  GiftOutlined, AppstoreOutlined, ShopOutlined
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

import orderService from '../api/orderService';
import cartService from '../api/cartService';
import provinceService from '../api/provinceService';
import userService from '../api/userService';
import couponService from '../api/couponService';

const { Option } = Select;
const { Title, Text } = Typography;
const { TabPane } = Tabs;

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
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const provinceRes = await provinceService.getAllProvinces();
        setProvinces(provinceRes || []);

        const cartRes = await cartService.getCart();
        const cartData = cartRes.data || { items: [], totalItems: 0, totalPrice: 0 };
        setCart(cartData);

        const addressesRes = await userService.getAddresses();
        setAddresses(addressesRes.data || []);

        const itemsTotal = cartData.totalPrice || 0;
        if (itemsTotal > 0) {
          try {
            const couponsRes = await couponService.getValidCoupons(itemsTotal);
            setValidCoupons(couponsRes || []);

            const applicable = (couponsRes || []).filter(coupon =>
              checkCouponApplicability(coupon, cartData.items).applicable
            );
            setAvailableCoupons(applicable);
          } catch (err) {
            console.log("Không thể tải mã giảm giá:", err.message);
            setValidCoupons([]);
            setAvailableCoupons([]);
          }
        }
      } catch (err) {
        message.error(err.message || 'Không thể tải dữ liệu trang');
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
      } catch (err) {
        message.error(err.message || 'Không thể tải danh sách xã/phường');
      }
    } else {
      setShippingFee(0);
    }
  };

  const handleAddressSelect = async (selected) => {
    const addressId = selected || null;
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

  // Kiểm tra tính áp dụng của coupon
  const checkCouponApplicability = (coupon, cartItems) => {
    if (!coupon || !cartItems || cartItems.length === 0) {
      return { applicable: false, reason: 'Giỏ hàng đang trống' };
    }

    const orderTotal = cart.totalPrice + shippingFee;
    if (coupon.minOrderValue && orderTotal < coupon.minOrderValue) {
      return {
        applicable: false,
        reason: `Đơn hàng cần tối thiểu ${coupon.minOrderValue.toLocaleString()}₫`
      };
    }

    if (coupon.scope === 'ALL_PRODUCTS' || !coupon.scope) {
      return { applicable: true, reason: 'Áp dụng cho tất cả sản phẩm' };
    }

    const applicableProducts = [];
    for (const item of cartItems) {
      const product = item.product || item;
      const productId = product.id || product.productId;
      const categoryId = product.categoryId || product.category?.id;
      const brandId = product.brandId || product.brand?.id;

      let matched = false;
      switch (coupon.scope) {
        case 'SPECIFIC_PRODUCTS':
          const ids = coupon.applicableProducts?.map(p => p.id) || coupon.productIds || [];
          if (ids.includes(productId)) matched = true;
          break;
        case 'CATEGORY':
          if (coupon.categoryId && categoryId === coupon.categoryId) matched = true;
          break;
        case 'BRAND':
          if (coupon.brandId && brandId === coupon.brandId) matched = true;
          break;
      }

      if (matched) {
        applicableProducts.push({
          name: product.productName || product.name,
          quantity: item.quantity
        });
      }
    }

    if (applicableProducts.length > 0) {
      return {
        applicable: true,
        reason: `Áp dụng cho ${applicableProducts.length} sản phẩm`,
        applicableProducts
      };
    }

    let reason = 'Không có sản phẩm phù hợp trong giỏ hàng';
    if (coupon.scope === 'CATEGORY') reason += ` (danh mục: ${coupon.categoryName || 'đã chọn'})`;
    if (coupon.scope === 'BRAND') reason += ` (thương hiệu: ${coupon.brandName || 'đã chọn'})`;

    return { applicable: false, reason };
  };

  const getScopeText = (scope) => {
    const map = {
      ALL_PRODUCTS: 'Tất cả sản phẩm',
      SPECIFIC_PRODUCTS: 'Sản phẩm cụ thể',
      CATEGORY: 'Theo danh mục',
      BRAND: 'Theo thương hiệu'
    };
    return map[scope] || scope;
  };

  const renderCouponDetails = (coupon) => {
    const check = checkCouponApplicability(coupon, cart.items);
    const { applicable, reason, applicableProducts } = check;

    return (
      <div style={{ padding: '12px', maxWidth: '420px' }}>
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <Tag color={applicable ? 'green' : 'red'}>
              {applicable ? 'Có thể sử dụng' : 'Không thể sử dụng'}
            </Tag>
            <Text type={applicable ? 'success' : 'danger'} style={{ marginLeft: 8 }}>
              {reason}
            </Text>
          </div>

          <div>
            <Text strong>Mô tả:</Text>{' '}
            <Text type="secondary">{coupon.description || 'Không có mô tả'}</Text>
          </div>

          <div>
            <Text strong>Giảm giá:</Text>
            {coupon.type === 'FIXED' ? (
              <Text strong style={{ color: '#52c41a', fontSize: 16 }}>
                {' '}{coupon.discountAmount?.toLocaleString()}₫
              </Text>
            ) : (
              <div>
                <Text strong style={{ color: '#eb2f96', fontSize: 16 }}>
                  {coupon.discountPercentage}%
                </Text>
                {coupon.maxDiscountAmount && (
                  <div style={{ fontSize: 12, color: '#fa8c16' }}>
                    Tối đa: {coupon.maxDiscountAmount.toLocaleString()}₫
                  </div>
                )}
              </div>
            )}
          </div>

          <div>
            <Text strong>Điều kiện áp dụng:</Text>
            <ul style={{ margin: '4px 0', paddingLeft: 16 }}>
              <li>Đơn hàng tối thiểu: {coupon.minOrderValue?.toLocaleString() || 0}₫</li>
              <li>Phạm vi: {getScopeText(coupon.scope)}</li>
              {coupon.categoryName && <li>Danh mục: {coupon.categoryName}</li>}
              {coupon.brandName && <li>Thương hiệu: {coupon.brandName}</li>}
            </ul>
          </div>

          {applicable && applicableProducts?.length > 0 && (
            <div>
              <Text strong>Sản phẩm được áp dụng ({applicableProducts.length}):</Text>
              <List
                size="small"
                dataSource={applicableProducts}
                renderItem={item => (
                  <List.Item style={{ padding: '2px 0' }}>
                    <Text ellipsis style={{ maxWidth: 280 }}>{item.name}</Text>
                    <Text type="secondary"> ×{item.quantity}</Text>
                  </List.Item>
                )}
              />
            </div>
          )}
        </Space>
      </div>
    );
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return message.warning('Vui lòng nhập mã giảm giá');
    if (appliedCoupon?.code === code) return message.warning('Mã này đã được áp dụng');

    setApplyingCoupon(true);
    try {
      const totalForApply = cart.totalPrice + shippingFee;
      const cartItemsForApi = cart.items.map(item => ({
        productId: item.productId || item.product?.id,
        quantity: item.quantity,
        size: item.size,
        product: {
          id: item.productId || item.product?.id,
          categoryId: item.product?.categoryId || item.product?.category?.id,
          brandId: item.product?.brandId || item.product?.brand?.id,
        }
      }));

      const discount = await couponService.applyCoupon({
        code,
        orderTotal: totalForApply,
        cartItems: cartItemsForApi
      });

      let couponInfo = validCoupons.find(c => c.code === code);
      if (!couponInfo) {
        try { couponInfo = await couponService.getCouponByCode(code); }
        catch (err) { console.log("Không lấy được thông tin mã:", err); }
      }

      const check = checkCouponApplicability(couponInfo || { scope: 'ALL_PRODUCTS' }, cart.items);
      if (!check.applicable) {
        message.error(`Không thể áp dụng mã ${code}: ${check.reason}`);
        return;
      }

      const newApplied = {
        code, discount, type: couponInfo?.type || 'FIXED',
        discountPercentage: couponInfo?.discountPercentage || 0,
        discountAmount: couponInfo?.discountAmount || 0,
        maxDiscountAmount: couponInfo?.maxDiscountAmount,
        minOrderValue: couponInfo?.minOrderValue || 0,
        description: couponInfo?.description || '',
        scope: couponInfo?.scope || 'ALL_PRODUCTS',
        categoryName: couponInfo?.categoryName,
        brandName: couponInfo?.brandName
      };

      setAppliedCoupon(newApplied);
      setDiscountAmount(discount);
      setCouponInput('');
      message.success(`✅ Đã áp dụng mã ${code} thành công! Giảm ${discount.toLocaleString()}₫`);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Mã giảm giá không hợp lệ hoặc đã hết hạn';
      message.error(msg);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    message.info(`Đã bỏ mã giảm giá ${appliedCoupon.code}`);
  };

  const handleViewCoupons = () => setShowCouponModal(true);

  const handleSelectCoupon = (coupon) => {
    const check = checkCouponApplicability(coupon, cart.items);
    if (!check.applicable) {
      message.warning(`Mã ${coupon.code} không thể sử dụng: ${check.reason}`);
      return;
    }
    setCouponInput(coupon.code);
    setShowCouponModal(false);
  };

  const handleSubmit = async (values) => {
    if (cart.items.length === 0) return message.error('Giỏ hàng đang trống');

    setLoading(true);
    const payload = {
      recipientName: values.recipientName,
      phone: values.phone,
      notes: values.notes || '',
      paymentMethod: values.paymentMethod,
      couponCode: appliedCoupon ? appliedCoupon.code : null,
    };

    if (selectedAddressId) payload.addressId = selectedAddressId;
    else {
      payload.street = values.street;
      payload.provinceCode = values.provinceCode;
      payload.wardCode = values.wardCode;
    }

    try {
      const res = await orderService.createOrderFromCart(payload);
      const orderId = res.orderId || res.data?.orderId;

      if (values.paymentMethod === 'COD') {
        message.success('Đặt hàng thành công! Chúng tôi sẽ giao hàng và thu tiền tại nhà.');
        navigate(`/order-confirmation/${orderId}`);
      } else {
        message.success('Đặt hàng thành công! Vui lòng chuyển khoản để hoàn tất.');
        navigate(`/payment/${orderId}`);
      }
    } catch (err) {
      if (err.response?.data?.message?.includes('Coupon') || err.message?.includes('coupon')) {
        message.warning('Mã giảm giá không hợp lệ, hệ thống sẽ tạo đơn hàng không áp dụng giảm giá');
        try {
          const retryPayload = { ...payload, couponCode: null };
          const res = await orderService.createOrderFromCart(retryPayload);
          const orderId = res.orderId || res.data?.orderId;
          message.success('Đặt hàng thành công (không có giảm giá)');
          navigate(values.paymentMethod === 'COD' ? `/order-confirmation/${orderId}` : `/payment/${orderId}`);
        } catch (retryErr) {
          message.error('Không thể tạo đơn hàng. Vui lòng thử lại sau.');
        }
      } else {
        message.error(err.response?.data?.message || err.message || 'Có lỗi xảy ra khi đặt hàng');
      }
    } finally {
      setLoading(false);
    }
  };

  const categorizedCoupons = useMemo(() => {
    return {
      allProductsCoupons: validCoupons.filter(c => c.scope === 'ALL_PRODUCTS'),
      specificCoupons: validCoupons.filter(c => c.scope === 'SPECIFIC_PRODUCTS'),
      categoryCoupons: validCoupons.filter(c => c.scope === 'CATEGORY'),
      brandCoupons: validCoupons.filter(c => c.scope === 'BRAND'),
    };
  }, [validCoupons]);

  const orderTotalBeforeDiscount = cart.totalPrice + shippingFee;
  const totalAmount = Math.max(0, orderTotalBeforeDiscount - discountAmount);
  const isCouponMinOrderMet = appliedCoupon
    ? orderTotalBeforeDiscount >= (appliedCoupon.minOrderValue || 0)
    : true;

  const couponColumns = [
    {
      title: 'Mã giảm giá',
      dataIndex: 'code',
      key: 'code',
      width: 110,
      render: (code, record) => (
        <Popover content={renderCouponDetails(record)} title={`Chi tiết mã ${code}`} trigger="hover">
          <Tag color="volcano" style={{ fontWeight: 'bold', cursor: 'pointer' }}>
            {code}
          </Tag>
        </Popover>
      )
    },
    { title: 'Mô tả', dataIndex: 'description', width: 200, ellipsis: true },
    {
      title: 'Phạm vi áp dụng',
      dataIndex: 'scope',
      width: 140,
      render: (scope, record) => {
        const text = getScopeText(scope);
        const color = scope === 'ALL_PRODUCTS' ? 'blue' : scope === 'SPECIFIC_PRODUCTS' ? 'green' : scope === 'CATEGORY' ? 'purple' : 'orange';
        return (
          <Tag color={color}>
            {text}
            {scope === 'CATEGORY' && record.categoryName && ` (${record.categoryName})`}
            {scope === 'BRAND' && record.brandName && ` (${record.brandName})`}
          </Tag>
        );
      }
    },
    {
      title: 'Mức giảm',
      width: 140,
      render: (_, record) => (
        <div style={{ textAlign: 'center' }}>
          {record.type === 'FIXED' ? (
            <Tag color="green">{record.discountAmount?.toLocaleString()}₫</Tag>
          ) : (
            <>
              <Tag color="red">{record.discountPercentage}%</Tag>
              {record.maxDiscountAmount && (
                <div style={{ fontSize: 11, color: '#fa8c16' }}>
                  Tối đa {record.maxDiscountAmount.toLocaleString()}₫
                </div>
              )}
            </>
          )}
        </div>
      )
    },
    {
      title: 'Đơn tối thiểu',
      dataIndex: 'minOrderValue',
      width: 120,
      render: v => v ? `${(v/1000).toFixed(0)}k₫` : 'Không yêu cầu'
    },
    {
      title: 'Trạng thái',
      width: 160,
      render: (_, record) => {
        const check = checkCouponApplicability(record, cart.items);
        const minMet = (cart.totalPrice + shippingFee) >= (record.minOrderValue || 0);
        const canApply = check.applicable && minMet;

        return (
          <div style={{ textAlign: 'center' }}>
            <Tag color={canApply ? 'success' : 'error'} icon={canApply ? <CheckCircleOutlined /> : <CloseCircleOutlined />}>
              {canApply ? 'Có thể sử dụng' : 'Không sử dụng được'}
            </Tag>
            {!canApply && (
              <div style={{ fontSize: 10, color: '#ff4d4f', marginTop: 2 }}>
                {minMet ? check.reason : 'Chưa đủ đơn tối thiểu'}
              </div>
            )}
          </div>
        );
      }
    },
    {
      title: 'Hành động',
      width: 100,
      render: (_, record) => {
        const check = checkCouponApplicability(record, cart.items);
        const canApply = check.applicable && (cart.totalPrice + shippingFee) >= (record.minOrderValue || 0);

        return (
          <Button
            size="small"
            type={appliedCoupon?.code === record.code ? 'default' : 'primary'}
            onClick={() => handleSelectCoupon(record)}
            disabled={!canApply}
            icon={appliedCoupon?.code === record.code ? <CheckCircleOutlined /> : null}
          >
            {appliedCoupon?.code === record.code ? 'Đã chọn' : 'Chọn mã'}
          </Button>
        );
      }
    }
  ];

  if (loading && provinces.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '100px' }}>
        <Spin size="large" tip="Đang tải thông tin..." />
      </div>
    );
  }

  return (
    <div style={{ padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Title level={2} style={{ textAlign: 'center', marginBottom: 32, color: '#1890ff' }}>
          <ShoppingCartOutlined /> Hoàn tất đơn hàng
        </Title>

        <Row gutter={[32, 32]}>
          <Col xs={24} lg={16}>
            <Card title={<><UserOutlined style={{ color: '#1890ff' }} /> Thông tin giao hàng</>} bodyStyle={{ padding: 24 }}>
              <Spin spinning={loading}>
                <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ paymentMethod: 'COD' }}>
                  <Row gutter={16}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="recipientName"
                        label={<><UserOutlined /> Họ và tên người nhận</>}
                        rules={[{ required: true, message: 'Vui lòng nhập họ tên người nhận' }]}
                      >
                        <Input size="large" placeholder="Ví dụ: Nguyễn Văn A" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        name="phone"
                        label={<><PhoneOutlined /> Số điện thoại</>}
                        rules={[
                          { required: true, message: 'Vui lòng nhập số điện thoại' },
                          { pattern: /^[0-9]{10,11}$/, message: 'Số điện thoại không hợp lệ' }
                        ]}
                      >
                        <Input size="large" placeholder="Ví dụ: 0901234567" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item label="Chọn địa chỉ đã lưu">
                    <Select
                      size="large"
                      allowClear
                      placeholder="Chọn một địa chỉ giao hàng đã lưu"
                      onChange={handleAddressSelect}
                    >
                      {addresses.map(addr => (
                        <Option key={addr.id} value={addr.id}>
                          {addr.fullAddress} {addr.isDefault && <Tag color="blue">Mặc định</Tag>}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  {!selectedAddressId && (
                    <>
                      <Button type="dashed" block icon={<PlusOutlined />} onClick={handleAddNewAddress} style={{ marginBottom: 16 }}>
                        Thêm địa chỉ mới
                      </Button>

                      <Form.Item
                        name="street"
                        label={<><HomeOutlined /> Địa chỉ chi tiết (số nhà, đường...)</>}
                        rules={[{ required: true, message: 'Vui lòng nhập địa chỉ chi tiết' }]}
                      >
                        <Input.TextArea rows={2} placeholder="Ví dụ: 123 Đường ABC, Phường XYZ" size="large" />
                      </Form.Item>

                      <Row gutter={16}>
                        <Col xs={24} md={12}>
                          <Form.Item
                            name="provinceCode"
                            label={<><EnvironmentOutlined /> Tỉnh/Thành phố</>}
                            rules={[{ required: true, message: 'Vui lòng chọn tỉnh/thành phố' }]}
                          >
                            <Select
                              size="large"
                              showSearch
                              placeholder="Chọn tỉnh/thành"
                              onChange={handleProvinceChange}
                              optionFilterProp="children"
                            >
                              {provinces.map(p => (
                                <Option key={p.code} value={p.code}>{p.name}</Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                          <Form.Item
                            name="wardCode"
                            label={<><EnvironmentOutlined /> Quận/Huyện - Xã/Phường</>}
                            rules={[{ required: true, message: 'Vui lòng chọn xã/phường' }]}
                          >
                            <Select
                              size="large"
                              showSearch
                              placeholder="Chọn xã/phường"
                              disabled={!wards.length}
                              optionFilterProp="children"
                            >
                              {wards.map(w => (
                                <Option key={w.code} value={w.code}>{w.name}</Option>
                              ))}
                            </Select>
                          </Form.Item>
                        </Col>
                      </Row>
                    </>
                  )}

                  <Divider />

                  <Form.Item
                    name="paymentMethod"
                    label={<><CreditCardOutlined /> Phương thức thanh toán</>}
                    rules={[{ required: true, message: 'Vui lòng chọn phương thức thanh toán' }]}
                  >
                    <Select size="large">
                      <Option value="COD">
                        <Space>
                          <CreditCardOutlined style={{ color: '#faad14' }} />
                          Thanh toán khi nhận hàng (COD)
                        </Space>
                      </Option>
                      <Option value="SEPAY">
                        <Space>
                          <CreditCardOutlined style={{ color: '#52c41a' }} />
                          Chuyển khoản ngân hàng
                        </Space>
                      </Option>
                    </Select>
                  </Form.Item>

                  <Form.Item name="notes" label="Ghi chú cho đơn hàng (tùy chọn)">
                    <Input.TextArea rows={3} placeholder="Ví dụ: Giao giờ hành chính, gọi trước khi đến..." size="large" />
                  </Form.Item>

                  <Form.Item>
                    <Button
                      type="primary"
                      htmlType="submit"
                      block
                      size="large"
                      loading={loading}
                      style={{ height: 56, fontSize: 18, fontWeight: 'bold' }}
                    >
                      <ShoppingCartOutlined /> Đặt hàng ngay ({totalAmount.toLocaleString()}₫)
                    </Button>
                  </Form.Item>
                </Form>
              </Spin>
            </Card>
          </Col>

          <Col xs={24} lg={8}>
            <Card
              title={
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space>
                    <ShoppingCartOutlined style={{ color: '#1890ff' }} />
                    <Text strong>Tóm tắt đơn hàng</Text>
                  </Space>
                  <Tag color="blue">{cart.totalItems} sản phẩm</Tag>
                </Space>
              }
              bodyStyle={{ padding: 24 }}
            >
              {cart.items.length === 0 ? (
                <Alert message="Giỏ hàng trống" description="Vui lòng thêm sản phẩm trước khi thanh toán" type="warning" showIcon />
              ) : (
                <>
                  <div style={{ maxHeight: 300, overflowY: 'auto', marginBottom: 16 }}>
                    {cart.items.map(item => (
                      <div key={item.cartItemId || item.id} style={{ padding: '12px 0', borderBottom: '1px dashed #eee', display: 'flex', alignItems: 'flex-start' }}>
                        <Image
                          src={item.productImageUrl || '/images/default-product.jpg'}
                          width={60}
                          height={60}
                          style={{ borderRadius: 8, objectFit: 'cover' }}
                          preview={false}
                        />
                        <div style={{ marginLeft: 12, flex: 1 }}>
                          <Text strong style={{ fontSize: 14 }}>{item.productName}</Text>
                          <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Space size={6}>
                              <Tag color="blue">SL: {item.quantity}</Tag>
                              {item.size && <Tag color="green">Size: {item.size}</Tag>}
                            </Space>
                            <Text strong style={{ color: '#ff4d4f', fontSize: 15 }}>
                              {(item.price * item.quantity).toLocaleString()}₫
                            </Text>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Divider style={{ margin: '16px 0' }} />

                  <div style={{ marginBottom: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                      <Text strong style={{ fontSize: 15 }}>
                        <TagOutlined /> Mã giảm giá
                      </Text>
                      <Space>
                        {availableCoupons.length > 0 && (
                          <Tag color="green" icon={<GiftOutlined />}>
                            {availableCoupons.length} mã khả dụng
                          </Tag>
                        )}
                        <Button type="link" size="small" icon={<EyeOutlined />} onClick={handleViewCoupons}>
                          Xem tất cả mã
                        </Button>
                      </Space>
                    </div>

                    <Space.Compact style={{ width: '100%' }}>
                      <Input
                        placeholder="Nhập mã giảm giá"
                        value={couponInput}
                        onChange={e => setCouponInput(e.target.value.toUpperCase())}
                        onPressEnter={handleApplyCoupon}
                        prefix={<TagOutlined />}
                        size="large"
                      />
                      <Button type="primary" size="large" loading={applyingCoupon} onClick={handleApplyCoupon}>
                        Áp dụng
                      </Button>
                    </Space.Compact>

                    {appliedCoupon && (
                      <div style={{
                        marginTop: 16,
                        padding: 16,
                        borderRadius: 8,
                        backgroundColor: isCouponMinOrderMet ? '#f6ffed' : '#fff2e8',
                        border: `1px solid ${isCouponMinOrderMet ? '#b7eb8f' : '#ffd591'}`
                      }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <Space>
                              <Tag color={isCouponMinOrderMet ? 'green' : 'orange'} icon={<TagOutlined />}>
                                {appliedCoupon.code}
                              </Tag>
                              <div>
                                <Text strong>{appliedCoupon.description || 'Mã giảm giá đang áp dụng'}</Text>
                                {appliedCoupon.scope === 'CATEGORY' && appliedCoupon.categoryName && (
                                  <div style={{ fontSize: 12, color: '#722ed1' }}>
                                    <AppstoreOutlined /> {appliedCoupon.categoryName}
                                  </div>
                                )}
                                {appliedCoupon.scope === 'BRAND' && appliedCoupon.brandName && (
                                  <div style={{ fontSize: 12, color: '#fa541c' }}>
                                    <ShopOutlined /> {appliedCoupon.brandName}
                                  </div>
                                )}
                              </div>
                            </Space>
                            <Button size="small" danger onClick={handleRemoveCoupon}>
                              Bỏ mã
                            </Button>
                          </div>

                          {!isCouponMinOrderMet && appliedCoupon.minOrderValue && (
                            <Alert
                              message={`Cần đơn hàng từ ${appliedCoupon.minOrderValue.toLocaleString()}₫ để áp dụng mã này`}
                              type="warning"
                              showIcon
                              style={{ marginTop: 8 }}
                            />
                          )}

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                            <Text strong style={{ fontSize: 16 }}>
                              {appliedCoupon.type === 'FIXED'
                                ? `Giảm ${appliedCoupon.discountAmount?.toLocaleString()}₫`
                                : `Giảm ${appliedCoupon.discountPercentage}%`}
                              {appliedCoupon.maxDiscountAmount && appliedCoupon.type !== 'FIXED' && (
                                <span style={{ fontSize: 12, color: '#fa8c16', marginLeft: 4 }}>
                                  (tối đa {appliedCoupon.maxDiscountAmount.toLocaleString()}₫)
                                </span>
                              )}
                            </Text>
                            <Text strong style={{ color: '#52c41a', fontSize: 20 }}>
                              -{appliedCoupon.discount?.toLocaleString()}₫
                            </Text>
                          </div>
                        </Space>
                      </div>
                    )}

                    {availableCoupons.length > 0 && !appliedCoupon && (
                      <div style={{ marginTop: 16 }}>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                          💡 Gợi ý mã giảm giá đang khả dụng:
                        </Text>
                        <Space wrap style={{ marginTop: 8 }}>
                          {availableCoupons.slice(0, 5).map(c => (
                            <Tag
                              key={c.code}
                              color="blue"
                              style={{ cursor: 'pointer', fontSize: 12 }}
                              onClick={() => setCouponInput(c.code)}
                            >
                              {c.code} ({c.type === 'FIXED' ? `${c.discountAmount?.toLocaleString()}₫` : `${c.discountPercentage}%`})
                            </Tag>
                          ))}
                          {availableCoupons.length > 5 && (
                            <Tag style={{ cursor: 'pointer' }} onClick={handleViewCoupons}>
                              +{availableCoupons.length - 5} mã khác
                            </Tag>
                          )}
                        </Space>
                      </div>
                    )}
                  </div>

                  <div style={{ textAlign: 'right', fontSize: 15 }}>
                    <div style={{ marginBottom: 8 }}>
                      <Text>Tạm tính ({cart.totalItems} sản phẩm):</Text>{' '}
                      <Text strong>{cart.totalPrice.toLocaleString()}₫</Text>
                    </div>
                    <div style={{ marginBottom: 8 }}>
                      <Text>Phí vận chuyển:</Text>{' '}
                      <Text strong>{shippingFee.toLocaleString()}₫</Text>
                    </div>
                    {appliedCoupon && (
                      <div style={{ marginBottom: 8, color: isCouponMinOrderMet ? '#52c41a' : '#fa8c16' }}>
                        <Text>Giảm giá ({appliedCoupon.code}):</Text>{' '}
                        <Text strong>-{appliedCoupon.discount?.toLocaleString()}₫</Text>
                      </div>
                    )}
                    <Divider style={{ margin: '16px 0' }} />
                    <div style={{ fontSize: 20, fontWeight: 'bold' }}>
                      <Text>Tổng thanh toán:</Text>{' '}
                      <span style={{ color: '#ff4d4f', fontSize: 24 }}>
                        {totalAmount.toLocaleString()}₫
                      </span>
                    </div>
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
                      * Giảm giá chỉ áp dụng cho giá trị sản phẩm
                    </Text>
                  </div>
                </>
              )}
            </Card>
          </Col>
        </Row>

        {/* Modal danh sách mã giảm giá */}
        <Modal
          title={<><GiftOutlined style={{ color: '#eb2f96' }} /> Danh sách mã giảm giá khả dụng</>}
          open={showCouponModal}
          onCancel={() => setShowCouponModal(false)}
          footer={null}
          width={1050}
          style={{ top: 20 }}
        >
          <div style={{ marginBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            <Tag color="blue" icon={<GiftOutlined />}>Tất cả: {categorizedCoupons.allProductsCoupons.length}</Tag>
            <Tag color="green">Sản phẩm cụ thể: {categorizedCoupons.specificCoupons.length}</Tag>
            <Tag color="purple" icon={<AppstoreOutlined />}>Theo danh mục: {categorizedCoupons.categoryCoupons.length}</Tag>
            <Tag color="orange" icon={<ShopOutlined />}>Theo thương hiệu: {categorizedCoupons.brandCoupons.length}</Tag>
            <Tag color="gold" icon={<CheckCircleOutlined />}>
              <strong>{availableCoupons.length}</strong> mã có thể sử dụng ngay
            </Tag>
          </div>

          <Tabs defaultActiveKey="applicable" size="large">
            <TabPane tab={`Có thể sử dụng (${availableCoupons.length})`} key="applicable">
              {availableCoupons.length > 0 ? (
                <Table
                  columns={couponColumns}
                  dataSource={availableCoupons}
                  rowKey="id"
                  pagination={{ pageSize: 8 }}
                  size="middle"
                  scroll={{ x: 900 }}
                />
              ) : (
                <Alert
                  message="Hiện tại chưa có mã giảm giá nào phù hợp"
                  description="Bạn có thể thêm sản phẩm hoặc tăng giá trị đơn hàng để mở khóa mã giảm giá"
                  type="info"
                  showIcon
                />
              )}
            </TabPane>
            <TabPane tab={`Tất cả mã (${validCoupons.length})`} key="all">
              <Table
                columns={couponColumns}
                dataSource={validCoupons}
                rowKey="id"
                pagination={{ pageSize: 8 }}
                size="middle"
                scroll={{ x: 900 }}
              />
            </TabPane>
          </Tabs>

          <Alert
            style={{ marginTop: 16 }}
            message="Hướng dẫn sử dụng mã giảm giá"
            description={
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                <li>Mã <strong>tất cả sản phẩm</strong>: Có thể dùng với bất kỳ sản phẩm nào trong giỏ</li>
                <li>Mã <strong>sản phẩm cụ thể</strong>: Chỉ áp dụng khi có đúng sản phẩm đó</li>
                <li>Mã <strong>theo danh mục/thương hiệu</strong>: Chỉ áp dụng cho sản phẩm thuộc danh mục hoặc thương hiệu được chỉ định</li>
                <li>Di chuột vào mã để xem chi tiết điều kiện</li>
              </ul>
            }
            type="info"
            showIcon
          />
        </Modal>
      </div>
    </div>
  );
};

export default CheckoutPage;