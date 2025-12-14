import React, { useEffect, useState, useMemo } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Select,
  message,
  Popconfirm,
  Space,
  Typography,
  Tag,
  Row,
  Col,
  TreeSelect,
  Card,
  Divider,
  Spin,
  Alert,
  Image, // Thêm Image component
} from "antd";
import { 
  PlusOutlined, 
  EditOutlined, 
  DeleteOutlined, 
  ReloadOutlined,
  GlobalOutlined,
  ShoppingOutlined,
  AppstoreOutlined,
  ShopOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  PictureOutlined, // Thêm icon ảnh
} from "@ant-design/icons";
import couponService from "../../api/couponService";
import productService from "../../api/productService";
import categoryService from "../../api/categoryService";
import brandService from "../../api/brandService";
import dayjs from "dayjs";

const { Title, Text } = Typography;
const { Option } = Select;
const { TreeNode } = TreeSelect;

const AdminCouponListPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ 
    current: 1, 
    pageSize: 10, 
    total: 0 
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form] = Form.useForm();
  const [loadingData, setLoadingData] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState([]);

  // Fetch data
  useEffect(() => {
    fetchCategories();
    fetchBrands();
    fetchProducts();
    fetchCoupons(1, 10);
  }, []);

  const fetchCoupons = async (page = 1, size = 10) => {
    try {
      setLoading(true);
      const res = await couponService.getAllCoupons(page - 1, size);
      
      if (res && res.data) {
        setCoupons(res.data);
        setPagination(prev => ({
          ...prev,
          current: page,
          pageSize: size,
          total: res.totalElements || 0,
        }));
      } else {
        setCoupons(res || []);
        setPagination(prev => ({
          ...prev,
          current: page,
          pageSize: size,
          total: (res || []).length,
        }));
      }
    } catch (error) {
      message.error("Không thể tải danh sách mã giảm giá");
      console.error("Fetch coupons error:", error);
      setCoupons([]);
      setPagination(prev => ({ ...prev, current: 1, total: 0 }));
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      setLoadingData(true);
      const res = await categoryService.getAllCategories();
      // Đảm bảo categories có imageUrl
      const categoriesWithImages = (res || []).map(cat => ({
        ...cat,
        imageUrl: cat.imageUrl || null
      }));
      setCategories(categoriesWithImages);
    } catch (error) {
      console.error("Không thể tải danh mục:", error);
      message.error("Không thể tải danh mục sản phẩm");
      setCategories([]);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchBrands = async () => {
    try {
      setLoadingData(true);
      const res = await brandService.getAllBrandsNoPaging();
      // Đảm bảo brands có logoUrl
      const brandsWithLogos = (res || []).map(brand => ({
        ...brand,
        logoUrl: brand.logoUrl || brand.imageUrl || null
      }));
      setBrands(brandsWithLogos);
    } catch (error) {
      console.error("Không thể tải thương hiệu:", error);
      message.error("Không thể tải thương hiệu");
      setBrands([]);
    } finally {
      setLoadingData(false);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoadingData(true);
      const res = await productService.searchProducts({
        page: 0,
        size: 1000,
        sort: "name,asc"
      });
      
      if (res?.data?.data) {
        setProducts(res.data.data);
      } else if (res?.data) {
        setProducts(res.data);
      } else if (Array.isArray(res)) {
        setProducts(res);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error("Không thể tải sản phẩm:", error);
      message.error("Không thể tải danh sách sản phẩm");
      setProducts([]);
    } finally {
      setLoadingData(false);
    }
  };

  // Build tree options for categories với ảnh
  const buildCategoryTree = (categories, parentId = null, level = 1) => {
    return categories
      .filter(item => item.parentId === parentId)
      .map(item => {
        const category = categories.find(c => c.id === item.id);
        return {
          title: (
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: 8,
              padding: "4px 0"
            }}>
              {category?.imageUrl ? (
                <Image
                  src={category.imageUrl}
                  width={24}
                  height={24}
                  preview={false}
                  style={{
                    borderRadius: 4,
                    objectFit: 'cover',
                    border: '1px solid #f0f0f0',
                    flexShrink: 0
                  }}
                  fallback={
                    <div style={{
                      width: 24,
                      height: 24,
                      background: '#f5f5f5',
                      borderRadius: 4,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <PictureOutlined style={{ color: '#999', fontSize: 12 }} />
                    </div>
                  }
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.innerHTML = `
                      <div style="width:24px;height:24px;background:#f5f5f5;border-radius:4px;display:flex;align-items:center;justify-content:center">
                        <span style="color:#999;font-size:12px">IMG</span>
                      </div>
                    `;
                  }}
                />
              ) : (
                <div style={{
                  width: 24,
                  height: 24,
                  background: '#f5f5f5',
                  borderRadius: 4,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <PictureOutlined style={{ color: '#999', fontSize: 12 }} />
                </div>
              )}
              <span style={{ 
                fontWeight: level === 1 ? 600 : 400,
                color: level === 1 ? '#1890ff' : level === 2 ? '#52c41a' : '#8c8c8c'
              }}>
                {item.name}
              </span>
            </div>
          ),
          value: item.id,
          key: item.id,
          label: item.name,
          imageUrl: category?.imageUrl,
          children: buildCategoryTree(categories, item.id, level + 1)
        };
      });
  };

  const categoryTreeData = useMemo(() => buildCategoryTree(categories), [categories]);

  const handleSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        startDate: values.startDate.format("YYYY-MM-DDTHH:mm:ss"),
        endDate: values.endDate.format("YYYY-MM-DDTHH:mm:ss"),
        scope: values.scope || "ALL_PRODUCTS",
      };

      if (values.scope === "SPECIFIC_PRODUCTS") {
        payload.productIds = selectedProducts;
      } else if (values.scope === "CATEGORY") {
        payload.categoryId = values.categoryId;
      } else if (values.scope === "BRAND") {
        payload.brandId = values.brandId;
      }

      if (editingCoupon) {
        await couponService.updateCoupon(editingCoupon.id, payload);
        message.success("Cập nhật mã giảm giá thành công");
      } else {
        await couponService.createCoupon(payload);
        message.success("Tạo mã giảm giá thành công");
      }

      setModalVisible(false);
      form.resetFields();
      setSelectedProducts([]);
      setEditingCoupon(null);
      fetchCoupons(pagination.current, pagination.pageSize);
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Lưu thất bại";
      message.error(msg);
      console.error("Submit error:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      await couponService.deleteCoupon(id);
      message.success("Xoá thành công");
      fetchCoupons(pagination.current, pagination.pageSize);
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Xoá thất bại";
      message.error(msg);
    }
  };

  const getScopeIcon = (scope) => {
    const icons = {
      ALL_PRODUCTS: <GlobalOutlined style={{ color: "#1890ff" }} />,
      SPECIFIC_PRODUCTS: <ShoppingOutlined style={{ color: "#52c41a" }} />,
      CATEGORY: <AppstoreOutlined style={{ color: "#722ed1" }} />,
      BRAND: <ShopOutlined style={{ color: "#fa8c16" }} />,
    };
    return icons[scope] || <GlobalOutlined />;
  };

  const getScopeText = (scope) => {
    const texts = {
      ALL_PRODUCTS: "Tất cả sản phẩm",
      SPECIFIC_PRODUCTS: "Sản phẩm cụ thể",
      CATEGORY: "Theo danh mục",
      BRAND: "Theo thương hiệu",
    };
    return texts[scope] || scope;
  };

  const getScopeColor = (scope) => {
    const colors = {
      ALL_PRODUCTS: "blue",
      SPECIFIC_PRODUCTS: "green",
      CATEGORY: "purple",
      BRAND: "orange",
    };
    return colors[scope] || "default";
  };

  const getStatusTag = (coupon) => {
    if (!coupon || !coupon.startDate || !coupon.endDate) {
      return <Tag icon={<ClockCircleOutlined />} color="default">Không xác định</Tag>;
    }
    
    const now = dayjs();
    const startDate = dayjs(coupon.startDate);
    const endDate = dayjs(coupon.endDate);
    
    if (now.isBefore(startDate)) {
      return <Tag icon={<ClockCircleOutlined />} color="default">Sắp diễn ra</Tag>;
    } else if (now.isAfter(endDate)) {
      return <Tag icon={<CloseCircleOutlined />} color="red">Đã hết hạn</Tag>;
    } else {
      return <Tag icon={<CheckCircleOutlined />} color="green">Đang hoạt động</Tag>;
    }
  };

  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
      total: newPagination.total,
    });
    fetchCoupons(newPagination.current, newPagination.pageSize);
  };

  // Custom render cho TreeSelect node
  const renderTreeSelectNode = (nodeData) => {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {nodeData.imageUrl ? (
          <Image
            src={nodeData.imageUrl}
            width={20}
            height={20}
            preview={false}
            style={{
              borderRadius: 4,
              objectFit: 'cover',
              border: '1px solid #f0f0f0',
              flexShrink: 0
            }}
            fallback={
              <div style={{
                width: 20,
                height: 20,
                background: '#f5f5f5',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <PictureOutlined style={{ color: '#999', fontSize: 10 }} />
              </div>
            }
          />
        ) : (
          <div style={{
            width: 20,
            height: 20,
            background: '#f5f5f5',
            borderRadius: 4,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <PictureOutlined style={{ color: '#999', fontSize: 10 }} />
          </div>
        )}
        <span>{nodeData.title}</span>
      </div>
    );
  };

  const columns = [
    { 
      title: "Mã", 
      dataIndex: "code", 
      key: "code", 
      render: (t) => <Text strong style={{ fontSize: "14px" }}>{t || "—"}</Text> 
    },
    { 
      title: "Mô tả", 
      dataIndex: "description", 
      key: "description",
      ellipsis: true,
      width: 200,
      render: (text) => text || "—"
    },
    {
      title: "Phạm vi",
      dataIndex: "scope",
      key: "scope",
      width: 250,
      render: (scope, record) => {
        // Lấy thông tin danh mục/thương hiệu từ record
        let imageUrl = null;
        let name = "";
        let type = "";
        
        if (scope === "CATEGORY" && record.categoryId) {
          const category = categories.find(c => c.id === record.categoryId);
          if (category) {
            imageUrl = category.imageUrl;
            name = category.name;
            type = "Danh mục";
          }
        } else if (scope === "BRAND" && record.brandId) {
          const brand = brands.find(b => b.id === record.brandId);
          if (brand) {
            imageUrl = brand.logoUrl;
            name = brand.name;
            type = "Thương hiệu";
          }
        } else if (scope === "SPECIFIC_PRODUCTS") {
          const productCount = record.productIds?.length || 0;
          return (
            <Space direction="vertical" size={2}>
              <Tag 
                icon={getScopeIcon(scope)} 
                color={getScopeColor(scope)}
                style={{ display: "flex", alignItems: "center", gap: "4px" }}
              >
                {getScopeText(scope)}
              </Tag>
              <div style={{ fontSize: "12px", color: "#8c8c8c", paddingLeft: 24 }}>
                {productCount} sản phẩm được chọn
              </div>
            </Space>
          );
        }
        
        return (
          <Space direction="vertical" size={4}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  width={32}
                  height={32}
                  preview={false}
                  style={{
                    borderRadius: 6,
                    objectFit: 'cover',
                    border: '1px solid #f0f0f0'
                  }}
                  fallback={
                    <div style={{
                      width: 32,
                      height: 32,
                      background: '#f5f5f5',
                      borderRadius: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      <PictureOutlined style={{ color: '#999', fontSize: 14 }} />
                    </div>
                  }
                />
              ) : (
                <div style={{
                  width: 32,
                  height: 32,
                  background: '#f5f5f5',
                  borderRadius: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <PictureOutlined style={{ color: '#999', fontSize: 14 }} />
                </div>
              )}
              <Tag 
                icon={getScopeIcon(scope)} 
                color={getScopeColor(scope)}
                style={{ display: "flex", alignItems: "center", gap: "4px" }}
              >
                {getScopeText(scope)}
              </Tag>
            </div>
            {name && (
              <div style={{ 
                fontSize: "12px", 
                color: "#666",
                paddingLeft: 40
              }}>
                <strong>{type}:</strong> {name}
              </div>
            )}
          </Space>
        );
      },
    },
    {
      title: "Loại",
      dataIndex: "type",
      key: "type",
      render: (type) => (
        <Tag color={type === "FIXED" ? "green" : "volcano"}>
          {type === "FIXED" ? "Giảm tiền" : "Giảm %"}
        </Tag>
      ),
    },
    {
      title: "Giảm giá",
      key: "discount",
      render: (_, record) => {
        if (record.type === "FIXED") {
          return (
            <div>
              <Text strong style={{ color: "#52c41a", fontSize: "14px" }}>
                {record.discountAmount?.toLocaleString() || 0}₫
              </Text>
            </div>
          );
        }
        return (
          <div>
            <Text strong style={{ color: "#eb2f96", fontSize: "14px" }}>
              {record.discountPercentage || 0}%
            </Text>
            {record.maxDiscountAmount && (
              <div style={{ fontSize: "12px", color: "#8c8c8c" }}>
                Tối đa: {record.maxDiscountAmount.toLocaleString()}₫
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: "Đơn tối thiểu",
      dataIndex: "minOrderValue",
      render: (v) => (
        <Text strong>{v ? v.toLocaleString() : 0}₫</Text>
      ),
    },
    {
      title: "Trạng thái",
      key: "status",
      render: (_, record) => getStatusTag(record),
    },
    {
      title: "Hiệu lực",
      key: "date",
      width: 120,
      render: (_, r) => {
        if (!r.startDate || !r.endDate) {
          return <Text type="secondary">—</Text>;
        }
        return (
          <div style={{ fontSize: "12px" }}>
            <div>BĐ: {dayjs(r.startDate).format("DD/MM HH:mm")}</div>
            <div>KT: {dayjs(r.endDate).format("DD/MM HH:mm")}</div>
          </div>
        );
      },
    },
    {
      title: "Đã dùng",
      key: "usage",
      render: (_, record) => (
        <div style={{ textAlign: "center" }}>
          <Text strong>{record.usedCount || 0}</Text>
          {record.totalUsageLimit && (
            <div style={{ fontSize: "11px", color: "#8c8c8c" }}>
              / {record.totalUsageLimit}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Hành động",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EditOutlined />}
            size="small"
            onClick={() => {
              setEditingCoupon(record);
              const initialValues = {
                ...record,
                startDate: record.startDate ? dayjs(record.startDate) : dayjs(),
                endDate: record.endDate ? dayjs(record.endDate) : dayjs().add(30, 'day'),
                categoryId: record.categoryId || undefined,
                brandId: record.brandId || undefined,
              };
              
              if (record.scope === "SPECIFIC_PRODUCTS" && record.productIds) {
                setSelectedProducts(record.productIds);
              } else {
                setSelectedProducts([]);
              }
              
              form.setFieldsValue(initialValues);
              setModalVisible(true);
            }}
          />
          <Popconfirm 
            title="Xác nhận xoá mã giảm giá?" 
            description="Mã giảm giá đã có người sử dụng sẽ không thể xoá"
            onConfirm={() => handleDelete(record.id)}
            okText="Xoá"
            cancelText="Huỷ"
          >
            <Button danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const handleProductSelect = (selectedIds) => {
    setSelectedProducts(selectedIds);
  };

  return (
    <div style={{ padding: 24, background: "#f0f2f5", minHeight: "100vh" }}>
      <Card
        title={
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Title level={3} style={{ margin: 0, color: "#1890ff" }}>
              Quản lý mã giảm giá
            </Title>
            <Space>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => {
                  setEditingCoupon(null);
                  form.resetFields();
                  setSelectedProducts([]);
                  form.setFieldsValue({
                    scope: "ALL_PRODUCTS",
                    type: "FIXED",
                    minOrderValue: 0,
                    startDate: dayjs(),
                    endDate: dayjs().add(30, 'day'),
                  });
                  setModalVisible(true);
                }}
              >
                Thêm mã mới
              </Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => fetchCoupons(pagination.current, pagination.pageSize)}
                loading={loading}
              >
                Làm mới
              </Button>
            </Space>
          </div>
        }
        bordered={false}
        style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
      >
        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={coupons}
            rowKey="id"
            loading={loading}
            pagination={{
              current: pagination.current,
              pageSize: pagination.pageSize,
              total: pagination.total,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total, range) => 
                `${range[0]}-${range[1]} trên ${total} mã giảm giá`,
            }}
            onChange={handleTableChange}
            locale={{
              emptyText: "Không có mã giảm giá nào"
            }}
            scroll={{ x: 1300 }}
          />
        </Spin>
      </Card>

      {/* MODAL TẠO/SỬA COUPON */}
      <Modal
        title={
          editingCoupon ? (
            <Space>
              <EditOutlined />
              <span>Chỉnh sửa mã giảm giá</span>
            </Space>
          ) : (
            <Space>
              <PlusOutlined />
              <span>Tạo mã giảm giá mới</span>
            </Space>
          )
        }
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingCoupon(null);
          form.resetFields();
          setSelectedProducts([]);
        }}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Huỷ"
        width={900}
        style={{ top: 20 }}
        confirmLoading={loadingData}
        destroyOnClose
        footer={[
          <Button key="cancel" onClick={() => {
            setModalVisible(false);
            setEditingCoupon(null);
            form.resetFields();
            setSelectedProducts([]);
          }}>
            Huỷ
          </Button>,
          <Button key="submit" type="primary" onClick={() => form.submit()} loading={loadingData}>
            {editingCoupon ? "Cập nhật" : "Tạo mới"}
          </Button>
        ]}
      >
        <Spin spinning={loadingData}>
          <Form 
            form={form} 
            layout="vertical" 
            onFinish={handleSubmit}
            initialValues={{
              scope: "ALL_PRODUCTS",
              type: "FIXED",
              minOrderValue: 0,
              startDate: dayjs(),
              endDate: dayjs().add(30, 'day'),
            }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="code"
                  label="Mã giảm giá"
                  rules={[
                    { required: true, message: "Vui lòng nhập mã" },
                    { 
                      pattern: /^[A-Z0-9]+$/, 
                      message: "Chỉ cho phép chữ hoa và số (không dấu cách)" 
                    }
                  ]}
                >
                  <Input 
                    placeholder="SALE50, FREESHIP,..." 
                    style={{ textTransform: "uppercase" }}
                    allowClear
                    size="large"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="scope"
                  label="Phạm vi áp dụng"
                  rules={[{ required: true, message: "Chọn phạm vi" }]}
                >
                  <Select placeholder="Chọn phạm vi" size="large">
                    <Option value="ALL_PRODUCTS">
                      <Space>
                        <GlobalOutlined />
                        Tất cả sản phẩm
                      </Space>
                    </Option>
                    <Option value="SPECIFIC_PRODUCTS">
                      <Space>
                        <ShoppingOutlined />
                        Sản phẩm cụ thể
                      </Space>
                    </Option>
                    <Option value="CATEGORY">
                      <Space>
                        <AppstoreOutlined />
                        Theo danh mục
                      </Space>
                    </Option>
                    <Option value="BRAND">
                      <Space>
                        <ShopOutlined />
                        Theo thương hiệu
                      </Space>
                    </Option>
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            <Form.Item name="description" label="Mô tả (tuỳ chọn)">
              <Input.TextArea 
                rows={2} 
                placeholder="Mô tả về mã giảm giá..." 
                maxLength={200}
                showCount
                size="large"
              />
            </Form.Item>

            {/* HIỂN THỊ THEO SCOPE */}
            <Form.Item shouldUpdate noStyle>
              {({ getFieldValue }) => {
                const scope = getFieldValue("scope");
                
                return (
                  <>
                    {scope === "SPECIFIC_PRODUCTS" && (
                      <Form.Item
                        label="Chọn sản phẩm"
                        required
                        validateStatus={selectedProducts.length === 0 ? "error" : ""}
                        help={selectedProducts.length === 0 ? "Vui lòng chọn ít nhất 1 sản phẩm" : ""}
                      >
                        <Select
                          mode="multiple"
                          placeholder="Chọn sản phẩm"
                          style={{ width: "100%" }}
                          filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                          }
                          onChange={handleProductSelect}
                          value={selectedProducts}
                          loading={loadingData}
                          maxTagCount={3}
                          maxTagPlaceholder={(omittedValues) => 
                            `+ ${omittedValues.length} sản phẩm khác`
                          }
                          size="large"
                        >
                          {products.map(product => (
                            <Option 
                              key={product.id} 
                              value={product.id}
                              label={`${product.name} - ${product.price?.toLocaleString()}₫`}
                            >
                              <Space>
                                {product.images?.[0]?.imageUrl ? (
                                  <Image 
                                    src={product.images[0].imageUrl} 
                                    alt={product.name}
                                    width={30}
                                    height={30}
                                    style={{ 
                                      objectFit: "cover", 
                                      borderRadius: 4,
                                      border: '1px solid #f0f0f0'
                                    }}
                                    preview={false}
                                    fallback={
                                      <div style={{
                                        width: 30,
                                        height: 30,
                                        background: '#f5f5f5',
                                        borderRadius: 4,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}>
                                        <PictureOutlined style={{ color: '#999', fontSize: 12 }} />
                                      </div>
                                    }
                                  />
                                ) : (
                                  <div style={{ 
                                    width: 30, 
                                    height: 30, 
                                    background: '#f0f0f0', 
                                    borderRadius: 4,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    <PictureOutlined style={{ color: '#999', fontSize: 12 }} />
                                  </div>
                                )}
                                <span>
                                  {product.name} (Mã: {product.id}) - {product.price?.toLocaleString() || 0}₫
                                </span>
                              </Space>
                            </Option>
                          ))}
                        </Select>
                        {selectedProducts.length > 0 && (
                          <Alert
                            message={`Đã chọn ${selectedProducts.length} sản phẩm`}
                            type="info"
                            showIcon
                            style={{ marginTop: 8 }}
                          />
                        )}
                      </Form.Item>
                    )}

                    {scope === "CATEGORY" && (
                      <Form.Item
                        name="categoryId"
                        label="Chọn danh mục"
                        rules={[{ required: true, message: "Vui lòng chọn danh mục" }]}
                      >
                        <TreeSelect
                          placeholder="Chọn danh mục sản phẩm"
                          treeDefaultExpandAll
                          style={{ width: "100%" }}
                          treeData={categoryTreeData}
                          showSearch
                          treeNodeFilterProp="title"
                          fieldNames={{
                            label: 'title',
                            value: 'value',
                            children: 'children',
                          }}
                          allowClear
                          size="large"
                          treeNode={(nodeData) => renderTreeSelectNode(nodeData)}
                          dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                          dropdownRender={(menu) => (
                            <>
                              <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>
                                <Text strong>Danh mục sản phẩm</Text>
                              </div>
                              {menu}
                            </>
                          )}
                        />
                      </Form.Item>
                    )}

                    {scope === "BRAND" && (
                      <Form.Item
                        name="brandId"
                        label="Chọn thương hiệu"
                        rules={[{ required: true, message: "Vui lòng chọn thương hiệu" }]}
                      >
                        <Select 
                          placeholder="Chọn thương hiệu"
                          showSearch
                          optionFilterProp="children"
                          loading={loadingData}
                          allowClear
                          size="large"
                          optionLabelProp="label"
                          dropdownRender={(menu) => (
                            <div>
                              <div style={{ padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>
                                <Text strong>Thương hiệu sản phẩm</Text>
                              </div>
                              {menu}
                            </div>
                          )}
                        >
                          {brands.map(brand => (
                            <Option 
                              key={brand.id} 
                              value={brand.id}
                              label={brand.name}
                            >
                              <Space>
                                {brand.logoUrl ? (
                                  <Image
                                    src={brand.logoUrl}
                                    width={30}
                                    height={30}
                                    style={{
                                      borderRadius: 4,
                                      objectFit: 'cover',
                                      border: '1px solid #f0f0f0'
                                    }}
                                    preview={false}
                                    fallback={
                                      <div style={{
                                        width: 30,
                                        height: 30,
                                        background: '#f5f5f5',
                                        borderRadius: 4,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center'
                                      }}>
                                        <PictureOutlined style={{ color: '#999', fontSize: 12 }} />
                                      </div>
                                    }
                                  />
                                ) : (
                                  <div style={{ 
                                    width: 30, 
                                    height: 30, 
                                    background: '#f5f5f5', 
                                    borderRadius: 4,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                  }}>
                                    <PictureOutlined style={{ color: '#999', fontSize: 12 }} />
                                  </div>
                                )}
                                <div>
                                  <div style={{ fontWeight: 500 }}>{brand.name}</div>
                                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                                    Mã: {brand.id}
                                  </div>
                                </div>
                              </Space>
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    )}
                  </>
                );
              }}
            </Form.Item>

            <Divider />

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="type"
                  label="Loại giảm giá"
                  rules={[{ required: true, message: "Chọn loại giảm giá" }]}
                >
                  <Select placeholder="Chọn loại" size="large">
                    <Option value="FIXED">Giảm tiền cố định</Option>
                    <Option value="PERCENTAGE">Giảm theo phần trăm</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="minOrderValue"
                  label="Giá trị đơn hàng tối thiểu (₫)"
                  rules={[{ required: true, message: "Nhập giá trị tối thiểu" }]}
                >
                  <InputNumber
                    min={0}
                    step={10000}
                    style={{ width: "100%" }}
                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                    parser={value => value.replace(/\$\s?|(,*)/g, "")}
                    placeholder="Ví dụ: 500000"
                    size="large"
                  />
                </Form.Item>
              </Col>
            </Row>

            {/* DYNAMIC FIELD: FIXED vs PERCENTAGE */}
            <Form.Item shouldUpdate noStyle>
              {({ getFieldValue }) => {
                const type = getFieldValue("type");

                if (type === "FIXED") {
                  return (
                    <Form.Item
                      name="discountAmount"
                      label="Số tiền giảm (₫)"
                      rules={[{ required: true, message: "Nhập số tiền giảm" }]}
                    >
                      <InputNumber
                        min={1000}
                        step={1000}
                        style={{ width: "100%" }}
                        formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                        parser={value => value.replace(/\$\s?|(,*)/g, "")}
                        placeholder="Ví dụ: 50000"
                        size="large"
                      />
                    </Form.Item>
                  );
                }

                if (type === "PERCENTAGE") {
                  return (
                    <>
                      <Row gutter={16}>
                        <Col span={12}>
                          <Form.Item
                            name="discountPercentage"
                            label="Phần trăm giảm (%)"
                            rules={[
                              { required: true, message: "Nhập phần trăm" },
                              { type: "number", min: 1, max: 99, message: "Phải từ 1 đến 99%" },
                            ]}
                          >
                            <InputNumber 
                              min={1} 
                              max={99} 
                              style={{ width: "100%" }}
                              placeholder="Ví dụ: 20"
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                        <Col span={12}>
                          <Form.Item
                            name="maxDiscountAmount"
                            label="Giới hạn tiền giảm tối đa (₫)"
                            rules={[{ required: true, message: "Bắt buộc nhập giới hạn tiền giảm tối đa" }]}
                          >
                            <InputNumber
                              min={1000}
                              step={10000}
                              style={{ width: "100%" }}
                              formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                              parser={value => value.replace(/\$\s?|(,*)/g, "")}
                              placeholder="Ví dụ: 500000"
                              size="large"
                            />
                          </Form.Item>
                        </Col>
                      </Row>
                      
                      <Form.Item
                        name="maxApplicableOrderValue"
                        label="Chỉ áp dụng cho đơn tối đa (₫) (tuỳ chọn)"
                      >
                        <InputNumber
                          min={0}
                          step={100000}
                          style={{ width: "100%" }}
                          placeholder="Không giới hạn = để trống"
                          formatter={value => value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : ""}
                          parser={value => value.replace(/\$\s?|(,*)/g, "")}
                          size="large"
                        />
                      </Form.Item>
                    </>
                  );
                }
                return null;
              }}
            </Form.Item>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="maxUsagePerUser" label="Số lần dùng mỗi người">
                  <InputNumber 
                    min={1} 
                    style={{ width: "100%" }} 
                    placeholder="Không giới hạn = để trống"
                    size="large"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="totalUsageLimit" label="Tổng lượt sử dụng">
                  <InputNumber 
                    min={1} 
                    style={{ width: "100%" }} 
                    placeholder="Không giới hạn = để trống"
                    size="large"
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="startDate"
                  label="Ngày bắt đầu"
                  rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}
                >
                  <DatePicker 
                    showTime 
                    style={{ width: "100%" }} 
                    format="DD/MM/YYYY HH:mm" 
                    placeholder="Chọn ngày bắt đầu"
                    disabledDate={(current) => current && current < dayjs().startOf('day')}
                    size="large"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="endDate"
                  label="Ngày kết thúc"
                  rules={[{ required: true, message: "Chọn ngày kết thúc" }]}
                >
                  <DatePicker
                    showTime
                    style={{ width: "100%" }}
                    format="DD/MM/YYYY HH:mm"
                    placeholder="Chọn ngày kết thúc"
                    disabledDate={(current) => {
                      const start = form.getFieldValue("startDate");
                      return start && current && current < start.startOf("day");
                    }}
                    size="large"
                  />
                </Form.Item>
              </Col>
            </Row>
          </Form>
        </Spin>
      </Modal>

      {/* Custom CSS */}
      <style>{`
        .ant-image {
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }
        
        .ant-image-img {
          object-fit: cover;
        }
        
        .ant-select-tree .ant-select-tree-treenode {
          padding: 4px 0;
        }
        
        .ant-select-tree .ant-select-tree-node-content-wrapper {
          padding: 4px 8px;
          border-radius: 4px;
          transition: all 0.3s;
        }
        
        .ant-select-tree .ant-select-tree-node-content-wrapper:hover {
          background-color: #e6f7ff;
        }
        
        .ant-table-row:hover {
          background-color: #f6ffed !important;
        }
        
        .ant-table-thead > tr > th {
          background-color: #f0f8ff;
          font-weight: 600;
          color: #1890ff;
        }
        
        .ant-card-head {
          border-bottom: 2px solid #1890ff;
        }
        
        .ant-modal-content {
          border-radius: 12px;
        }
        
        .ant-modal-header {
          border-radius: 12px 12px 0 0;
          background: linear-gradient(135deg, #1890ff 0%, #36cfc9 100%);
        }
        
        .ant-modal-title {
          color: white !important;
        }
        
        .ant-modal-close {
          color: white !important;
        }
      `}</style>
    </div>
  );
};

export default AdminCouponListPage;