// === THAY THẾ TOÀN BỘ FILE CheckoutPage.jsx ===
// src/pages/CheckoutPage.jsx (Final Version - Fixed UI + Coupon Logic)
import React, { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Card, Row, Col, message, Spin, Table, Typography, Divider, Alert, Modal, Tag, Space, Tooltip, Image } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ShoppingCartOutlined, UserOutlined, EnvironmentOutlined, CreditCardOutlined, HomeOutlined, PhoneOutlined, PlusOutlined, TagOutlined, EyeOutlined, InfoCircleOutlined, CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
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
        setCart(cartRes.data || { items: [], totalItems: 0, totalPrice: 0 });

        const addressesRes = await userService.getAddresses();
        setAddresses(addressesRes.data || []);

        // Load valid coupons - CHỈ TÍNH TRÊN SẢN PHẨM
        const itemsTotal = cartRes.data?.totalPrice || 0;
        if (itemsTotal > 0) {
          try {
            const couponsRes = await couponService.getValidCoupons(itemsTotal);
            setValidCoupons(couponsRes || []);
          } catch (err) {
            console.log("Không thể load coupons:", err.message);
            setValidCoupons([]);
          }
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
        
        // Khi thay đổi tỉnh, tính lại coupons hợp lệ (chỉ dựa trên giá trị sản phẩm)
        const itemsTotal = cart.totalPrice;
        if (itemsTotal > 0) {
          const couponsRes = await couponService.getValidCoupons(itemsTotal);
          setValidCoupons(couponsRes || []);
        }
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

  // Hàm kiểm tra coupon có áp dụng được cho sản phẩm trong giỏ không - PHIÊN BẢN CHI TIẾT
  const checkCouponApplicability = (coupon, cartItems) => {
    if (!coupon || !cartItems || cartItems.length === 0) {
      return false;
    }
    
    // Nếu coupon áp dụng cho tất cả sản phẩm
    if (coupon.scope === 'ALL_PRODUCTS' || !coupon.scope) {
      return true;
    }
    
    // Kiểm tra từng sản phẩm trong giỏ
    for (const item of cartItems) {
      const product = item.product || item;
      const productId = product.id;
      const productCategoryId = product.categoryId || product.category?.id;
      const productBrandId = product.brandId || product.brand?.id;
      
      switch (coupon.scope) {
        case 'SPECIFIC_PRODUCTS':
          // Lấy danh sách sản phẩm được áp dụng
          const applicableProductIds = coupon.applicableProducts?.map(p => p.id) || 
                                       coupon.productIds || 
                                       [];
          
          if (applicableProductIds.length > 0 && applicableProductIds.includes(productId)) {
            return true;
          }
          break;
          
        case 'CATEGORY':
          if (coupon.categoryId && productCategoryId === coupon.categoryId) {
            return true;
          }
          break;
          
        case 'BRAND':
          if (coupon.brandId && productBrandId === coupon.brandId) {
            return true;
          }
          break;
          
        default:
          return false;
      }
    }
    
    return false;
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      message.warning('Vui lòng nhập mã giảm giá');
      return;
    }

    if (appliedCoupon && appliedCoupon.code === code) {
      message.warning('Mã này đã được áp dụng');
      return;
    }

    setApplyingCoupon(true);
    try {
      // Gọi API apply coupon với tổng giá trị đơn hàng (sản phẩm + shipping)
      const totalForApply = cart.totalPrice + shippingFee;
      
      // Sử dụng couponService.applyCoupon mới
      const discount = await couponService.applyCoupon({
        code: code,
        orderTotal: totalForApply
      });

      // Tìm thông tin đầy đủ của coupon từ danh sách validCoupons
      let couponInfo = validCoupons.find(c => c.code === code);
      
      // Nếu không có trong validCoupons, thử fetch thông tin coupon
      if (!couponInfo) {
        try {
          couponInfo = await couponService.getCouponByCode(code);
        } catch (err) {
          console.log("Không thể lấy thông tin coupon:", err.message);
        }
      }

      // KIỂM TRA KỸ: coupon có áp dụng được cho sản phẩm trong giỏ không
      if (couponInfo) {
        const hasApplicableProduct = checkCouponApplicability(couponInfo, cart.items);
        
        if (!hasApplicableProduct) {
          // Hiển thị thông báo chi tiết tại sao không áp dụng được
          let reason = '';
          switch (couponInfo.scope) {
            case 'SPECIFIC_PRODUCTS':
              reason = 'Coupon chỉ áp dụng cho sản phẩm cụ thể';
              break;
            case 'CATEGORY':
              reason = 'Coupon chỉ áp dụng cho danh mục sản phẩm';
              break;
            case 'BRAND':
              reason = 'Coupon chỉ áp dụng cho thương hiệu';
              break;
            default:
              reason = 'Coupon không áp dụng cho sản phẩm trong giỏ';
          }
          
          message.warning(`${reason}. Mã ${code} không thể áp dụng.`);
          setApplyingCoupon(false);
          return;
        }
      }

      // Cập nhật applied coupon
      const newAppliedCoupon = {
        code,
        discount,
        type: couponInfo?.type || 'FIXED',
        discountPercentage: couponInfo?.discountPercentage || 0,
        discountAmount: couponInfo?.discountAmount || 0,
        maxDiscountAmount: couponInfo?.maxDiscountAmount,
        maxApplicableOrderValue: couponInfo?.maxApplicableOrderValue,
        minOrderValue: couponInfo?.minOrderValue || 0,
        description: couponInfo?.description || '',
        scope: couponInfo?.scope || 'ALL_PRODUCTS'
      };

      setAppliedCoupon(newAppliedCoupon);
      setDiscountAmount(discount);
      setCouponInput('');
      
      message.success(`✅ Đã áp dụng mã ${code} thành công! Giảm ${discount.toLocaleString()}₫`);
    } catch (err) {
      console.error("Lỗi áp dụng coupon:", err);
      const errorMsg = err.response?.data?.message || err.message || 'Mã giảm giá không hợp lệ';
      message.error(errorMsg);
      
      // Xử lý các loại lỗi cụ thể
      if (errorMsg.includes('Đơn hàng phải từ')) {
        const minAmount = errorMsg.match(/\d+/)?.[0];
        if (minAmount) {
          message.info(`Coupon yêu cầu đơn hàng tối thiểu ${parseInt(minAmount).toLocaleString()}₫`);
        }
      }
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    if (appliedCoupon) {
      setAppliedCoupon(null);
      setDiscountAmount(0);
      message.info(`Đã bỏ mã ${appliedCoupon.code}`);
    }
  };

  const handleViewCoupons = () => {
    setShowCouponModal(true);
  };

  const handleSelectCoupon = (coupon) => {
    setCouponInput(coupon.code);
    setShowCouponModal(false);
    // Không apply ngay, để user nhấn nút Apply
  };

  const handleSubmit = async (values) => {
    if (cart.items.length === 0) {
      message.error('Giỏ hàng trống, vui lòng thêm sản phẩm trước khi đặt hàng');
      return;
    }

    setLoading(true);
    
    // XÂY DỰNG PAYLOAD THÔNG MINH (đặt ở đây để cả catch có thể dùng)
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

    try {
      console.log("Gửi order payload:", payload);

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
      
      // Xử lý lỗi coupon không hợp lệ (nhưng vẫn cho tạo đơn)
      if (err.message?.includes('Coupon không hợp lệ') || 
          err.message?.includes('coupon không hợp lệ') ||
          err.response?.data?.message?.includes('Coupon') ||
          err.response?.data?.message?.includes('coupon')) {
        message.warning('Coupon không hợp lệ, đơn hàng sẽ được tạo không có giảm giá');
        
        // Thử tạo đơn lại mà không có coupon
        try {
          const payloadWithoutCoupon = { ...payload, couponCode: null };
          const res = await orderService.createOrderFromCart(payloadWithoutCoupon);
          const orderId = res.orderId || res.data?.orderId;
          
          if (payload.paymentMethod === 'COD') {
            message.success('Đặt hàng COD thành công! (Không có giảm giá)');
            navigate(`/order-confirmation/${orderId}`);
          } else if (payload.paymentMethod === 'SEPAY') {
            message.info('Đã tạo đơn hàng. Vui lòng thanh toán qua chuyển khoản.');
            navigate(`/payment/${orderId}`);
          }
        } catch (retryErr) {
          console.error("Lỗi retry:", retryErr);
          message.error('Không thể tạo đơn hàng: ' + (retryErr.message || 'Lỗi hệ thống'));
        }
      } else {
        message.error(err?.response?.data?.message || err?.message || 'Không thể tạo đơn hàng');
      }
    } finally {
      setLoading(false);
    }
  };

  // Cột hiển thị sản phẩm với ảnh và tên đẹp hơn
  const columns = [
    {
      title: 'Sản phẩm',
      key: 'product',
      width: 250,
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <Image
            src={record.productImageUrl || '/images/default-product.jpg'}
            alt={record.productName}
            width={60}
            height={60}
            style={{
              borderRadius: 6,
              objectFit: 'cover',
              border: '1px solid #f0f0f0',
              flexShrink: 0
            }}
            preview={false}
            fallback="/images/default-product.jpg"
          />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <Text 
              strong 
              style={{ 
                fontSize: '14px',
                lineHeight: 1.4,
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}
            >
              {record.productName}
            </Text>
            {record.size && (
              <Tag color="blue" style={{ marginTop: 4, alignSelf: 'flex-start' }}>
                Size: {record.size}
              </Tag>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'SL',
      dataIndex: 'quantity',
      width: 60,
      align: 'center',
      render: (quantity) => (
        <Text strong style={{ fontSize: '15px' }}>×{quantity}</Text>
      ),
    },
    {
      title: 'Đơn giá',
      dataIndex: 'price',
      width: 100,
      align: 'right',
      render: (price) => (
        <Text type="secondary" style={{ fontSize: '13px' }}>
          {price?.toLocaleString()}₫
        </Text>
      ),
    },
    {
      title: 'Thành tiền',
      dataIndex: 'itemTotalPrice',
      width: 120,
      align: 'right',
      render: (price) => (
        <Text strong style={{ color: '#ff4d4f', fontSize: '14px' }}>
          {price?.toLocaleString()}₫
        </Text>
      ),
    },
  ];

  // Cột coupon modal với hiển thị chi tiết phạm vi
  const couponColumns = [
    { 
      title: 'Mã', 
      dataIndex: 'code', 
      key: 'code',
      width: 100,
      render: (code) => (
        <Tag color="volcano" style={{ fontWeight: 'bold', fontSize: '13px', padding: '2px 6px' }}>
          {code}
        </Tag>
      )
    },
    { 
      title: 'Mô tả', 
      dataIndex: 'description', 
      key: 'description',
      width: 180,
      ellipsis: true,
      render: (text) => text || '—'
    },
    {
      title: 'Phạm vi',
      dataIndex: 'scope',
      key: 'scope',
      width: 120,
      render: (scope) => {
        const scopeText = {
          ALL_PRODUCTS: 'Tất cả',
          SPECIFIC_PRODUCTS: 'SP cụ thể',
          CATEGORY: 'Danh mục',
          BRAND: 'Thương hiệu'
        }[scope] || scope;
        
        const scopeColor = {
          ALL_PRODUCTS: 'blue',
          SPECIFIC_PRODUCTS: 'green',
          CATEGORY: 'purple',
          BRAND: 'orange'
        }[scope] || 'default';
        
        return (
          <Tag color={scopeColor} style={{ fontSize: '12px', padding: '2px 6px' }}>
            {scopeText}
          </Tag>
        );
      }
    },
    {
      title: 'Giảm giá',
      key: 'discount',
      width: 150,
      render: (_, record) => {
        if (record.type === 'FIXED') {
          return (
            <div style={{ textAlign: 'center' }}>
              <Tag color="green" style={{ fontSize: '12px', padding: '2px 6px', marginBottom: 4 }}>
                {record.discountAmount?.toLocaleString()}₫
              </Tag>
              <div style={{ fontSize: '11px', color: '#8c8c8c' }}>Giảm cố định</div>
            </div>
          );
        }

        // PERCENTAGE + có CAP
        return (
          <div>
            <div style={{ textAlign: 'center', marginBottom: 4 }}>
              <Tag color="red" style={{ fontSize: '12px', padding: '2px 6px' }}>
                {record.discountPercentage}%
              </Tag>
            </div>
            {record.maxDiscountAmount && (
              <div style={{ fontSize: '11px', color: '#fa8c16' }}>
                ≤ {record.maxDiscountAmount.toLocaleString()}₫
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Đơn tối thiểu',
      dataIndex: 'minOrderValue',
      width: 100,
      align: 'right',
      render: (v) => (
        <div>
          <Text type="secondary" style={{ fontSize: '12px' }}>
            {v ? `${(v/1000).toFixed(0)}k` : '0'}₫
          </Text>
        </div>
      ),
    },
    {
      title: 'Kiểm tra',
      key: 'check',
      width: 120,
      render: (_, record) => {
        const isApplicable = checkCouponApplicability(record, cart.items);
        return (
          <div style={{ textAlign: 'center' }}>
            <Tag 
              color={isApplicable ? "success" : "error"} 
              icon={isApplicable ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
              style={{ fontSize: '11px', padding: '2px 6px' }}
            >
              {isApplicable ? "Áp dụng được" : "Không áp dụng"}
            </Tag>
            {!isApplicable && record.scope !== 'ALL_PRODUCTS' && (
              <div style={{ fontSize: '10px', color: '#ff4d4f', marginTop: 2 }}>
                Không có SP phù hợp
              </div>
            )}
          </div>
        );
      }
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 100,
      render: (_, record) => {
        const isApplicable = checkCouponApplicability(record, cart.items);
        return (
          <Button 
            type={appliedCoupon?.code === record.code ? 'default' : 'primary'}
            size="small" 
            onClick={() => handleSelectCoupon(record)}
            icon={appliedCoupon?.code === record.code ? <CheckCircleOutlined /> : null}
            disabled={!isApplicable}
            style={{ fontSize: '12px', padding: '2px 8px' }}
            title={!isApplicable ? "Coupon không áp dụng được cho sản phẩm trong giỏ" : ""}
          >
            {appliedCoupon?.code === record.code ? 'Đã chọn' : 'Chọn'}
          </Button>
        );
      },
    },
  ];

  // Tính toán tổng tiền (chỉ tính discount trên sản phẩm, không tính trên shipping)
  const orderTotalBeforeDiscount = cart.totalPrice + shippingFee;
  const totalAmount = Math.max(0, orderTotalBeforeDiscount - discountAmount);

  // Kiểm tra min order value của coupon
  const isCouponMinOrderMet = appliedCoupon ? 
    orderTotalBeforeDiscount >= (appliedCoupon.minOrderValue || 0) : true;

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
                      Đặt hàng ngay ({totalAmount.toLocaleString()}₫)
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
                  <Tag color="blue" style={{ marginLeft: 'auto' }}>
                    {cart.totalItems || 0} sản phẩm
                  </Tag>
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
                  <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '16px' }}>
                    {cart.items.map((item) => (
                      <div 
                        key={item.cartItemId || item.id} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'flex-start', 
                          padding: '12px 0',
                          borderBottom: '1px solid #f0f0f0'
                        }}
                      >
                        <Image
                          src={item.productImageUrl || '/images/default-product.jpg'}
                          alt={item.productName}
                          width={60}
                          height={60}
                          style={{
                            borderRadius: 6,
                            objectFit: 'cover',
                            border: '1px solid #f0f0f0',
                            flexShrink: 0
                          }}
                          preview={false}
                        />
                        <div style={{ marginLeft: '12px', flex: 1 }}>
                          <Text 
                            strong 
                            style={{ 
                              fontSize: '14px',
                              lineHeight: 1.4,
                              display: 'block',
                              marginBottom: '4px'
                            }}
                          >
                            {item.productName}
                          </Text>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Space size={4}>
                              <Tag color="blue" style={{ fontSize: '11px', padding: '1px 4px' }}>
                                SL: {item.quantity}
                              </Tag>
                              {item.size && (
                                <Tag color="green" style={{ fontSize: '11px', padding: '1px 4px' }}>
                                  Size: {item.size}
                                </Tag>
                              )}
                            </Space>
                            <div style={{ textAlign: 'right' }}>
                              <Text strong style={{ color: '#ff4d4f', fontSize: '14px' }}>
                                {(item.price * item.quantity).toLocaleString()}₫
                              </Text>
                              <div style={{ fontSize: '11px', color: '#8c8c8c' }}>
                                {item.price?.toLocaleString()}₫ × {item.quantity}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Divider style={{ margin: '16px 0' }} />

                  {/* Phần Coupon */}
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text strong>
                        <TagOutlined style={{ marginRight: 4 }} />
                        Mã giảm giá
                      </Text>
                      <Button 
                        icon={<EyeOutlined />} 
                        onClick={handleViewCoupons}
                        type="link"
                        size="small"
                      >
                        Xem mã khả dụng
                      </Button>
                    </div>
                    
                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                      <Input 
                        placeholder="Nhập mã giảm giá" 
                        prefix={<TagOutlined />} 
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        onPressEnter={handleApplyCoupon}
                        style={{ flex: 1 }}
                        size="middle"
                      />
                      <Button 
                        type="primary" 
                        onClick={handleApplyCoupon}
                        loading={applyingCoupon}
                      >
                        Áp dụng
                      </Button>
                    </div>

                    {/* Hiển thị coupon đã áp dụng */}
                    {appliedCoupon && (
                      <div style={{ 
                        marginTop: 12, 
                        padding: '12px', 
                        backgroundColor: isCouponMinOrderMet ? '#f6ffed' : '#fff2e8',
                        border: isCouponMinOrderMet ? '1px solid #b7eb8f' : '1px solid #ffd591',
                        borderRadius: '8px' 
                      }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Space>
                              <Tag color={isCouponMinOrderMet ? "green" : "orange"} icon={<TagOutlined />}>
                                {isCouponMinOrderMet ? 'ĐÃ ÁP DỤNG' : 'CHƯA ĐỦ ĐK'}
                              </Tag>
                              <Text strong style={{ fontSize: '15px', color: isCouponMinOrderMet ? '#52c41a' : '#fa8c16' }}>
                                {appliedCoupon.code}
                              </Text>
                            </Space>
                            <Button size="small" danger onClick={handleRemoveCoupon}>
                              Bỏ
                            </Button>
                          </div>

                          {/* Hiển thị thông báo nếu chưa đủ điều kiện */}
                          {!isCouponMinOrderMet && appliedCoupon.minOrderValue && (
                            <Alert
                              message={`Cần đơn hàng tối thiểu ${appliedCoupon.minOrderValue.toLocaleString()}₫`}
                              type="warning"
                              showIcon
                              style={{ marginBottom: 8, fontSize: '12px' }}
                            />
                          )}

                          {/* Hiển thị chi tiết giảm giá */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              {appliedCoupon.type === 'FIXED' ? (
                                <Text strong style={{ fontSize: '16px' }}>
                                  Giảm {appliedCoupon.discountAmount?.toLocaleString()}₫
                                </Text>
                              ) : (
                                <div>
                                  <Text strong style={{ fontSize: '16px' }}>
                                    Giảm {appliedCoupon.discountPercentage}%
                                  </Text>
                                  {appliedCoupon.maxDiscountAmount && (
                                    <div style={{ fontSize: '12px', color: '#fa8c16', marginTop: 2 }}>
                                      Tối đa: {appliedCoupon.maxDiscountAmount.toLocaleString()}₫
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            <Text strong style={{ color: isCouponMinOrderMet ? '#52c41a' : '#fa8c16', fontSize: '18px' }}>
                              -{appliedCoupon.discount?.toLocaleString()}₫
                            </Text>
                          </div>
                          
                          {/* Mô tả coupon */}
                          {appliedCoupon.description && (
                            <div style={{ 
                              fontSize: '12px', 
                              color: '#8c8c8c', 
                              fontStyle: 'italic',
                              marginTop: 4,
                              borderTop: '1px dashed #f0f0f0',
                              paddingTop: 4
                            }}>
                              {appliedCoupon.description}
                            </div>
                          )}
                        </Space>
                      </div>
                    )}
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
                      <Text>Tạm tính sản phẩm:</Text>
                      <Text strong>{cart.totalPrice.toLocaleString()}₫</Text>
                    </div>
                    <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between' }}>
                      <Text>Phí vận chuyển:</Text>
                      <Text strong>{shippingFee.toLocaleString()}₫</Text>
                    </div>
                    {appliedCoupon && (
                      <div style={{ 
                        marginBottom: 8, 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        color: isCouponMinOrderMet ? '#52c41a' : '#fa8c16'
                      }}>
                        <Text>
                          Giảm {appliedCoupon.code}: 
                          {!isCouponMinOrderMet && (
                            <Tooltip title={`Cần đơn hàng tối thiểu ${appliedCoupon.minOrderValue?.toLocaleString()}₫`}>
                              <InfoCircleOutlined style={{ marginLeft: 4, fontSize: '12px' }} />
                            </Tooltip>
                          )}
                        </Text>
                        <Text strong>-{appliedCoupon.discount?.toLocaleString()}₫</Text>
                      </div>
                    )}
                    <Divider style={{ margin: '12px 0' }} />
                    <div style={{ fontSize: '18px', color: '#262626', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold' }}>
                      <Text>Tổng thanh toán:</Text>
                      <span style={{ color: '#ff4d4f', fontSize: '20px' }}>{totalAmount.toLocaleString()}₫</span>
                    </div>
                    <small style={{ color: '#999', fontSize: '11px', display: 'block', marginTop: 4 }}>
                      *Giảm giá chỉ áp dụng trên giá trị sản phẩm
                    </small>
                  </div>
                </>
              )}
            </Card>
          </Col>
        </Row>

        {/* Modal hiển thị mã giảm giá */}
        <Modal
          title={
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <TagOutlined style={{ color: '#1890ff' }} />
              <span>Mã giảm giá có thể áp dụng</span>
              <Tag color="blue" style={{ marginLeft: 'auto' }}>
                {validCoupons.length} mã
              </Tag>
            </div>
          }
          open={showCouponModal}
          onCancel={() => setShowCouponModal(false)}
          footer={[
            <div key="info" style={{ flex: 1, textAlign: 'left', fontSize: '11px', color: '#666' }}>
              <InfoCircleOutlined style={{ marginRight: 4 }} />
              Mã chỉ áp dụng được khi có ít nhất 1 sản phẩm phù hợp trong giỏ
            </div>,
            <Button key="close" onClick={() => setShowCouponModal(false)}>
              Đóng
            </Button>
          ]}
          width={950}
        >
          {validCoupons.length === 0 ? (
            <Alert
              message="Không có mã giảm giá nào khả dụng"
              description="Vui lòng kiểm tra lại giá trị đơn hàng hoặc thử lại sau."
              type="info"
              showIcon
            />
          ) : (
            <>
              <Alert
                message={`Đang có ${cart.items?.length || 0} sản phẩm trong giỏ hàng`}
                description="Mã sẽ chỉ áp dụng nếu có sản phẩm phù hợp với phạm vi coupon"
                type="info"
                showIcon
                style={{ marginBottom: 16 }}
              />
              <Table
                columns={couponColumns}
                dataSource={validCoupons}
                rowKey="id"
                pagination={{ pageSize: 5 }}
                size="small"
                scroll={{ x: 900 }}
              />
            </>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default CheckoutPage;