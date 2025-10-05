import React, { useEffect, useState, useCallback } from "react";
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Select,
  Input,
  Space,
  message,
  Tag,
  Image,
  DatePicker,
  InputNumber,
  Row,
  Col,
  Typography,
  Spin,
  Collapse,
  Badge,
  Divider,
  Tooltip,
  Alert,
} from "antd";
import {
  EyeOutlined,
  EditOutlined,
  SearchOutlined,
  ReloadOutlined,
  ClearOutlined,
  ExportOutlined,
  FilterOutlined,
  CreditCardOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import adminOrderService from "../../api/admin/adminOrderService";
import dayjs from "dayjs";
import provinceService from "../../api/provinceService";

const { Option } = Select;
const { RangePicker } = DatePicker;
const { Title, Text } = Typography;
const { Panel } = Collapse;

const AdminOrderListPage = () => {
  const [orders, setOrders] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 20,
    total: 0,
  });
  const [searchParams, setSearchParams] = useState({});
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [isStatusModalVisible, setIsStatusModalVisible] = useState(false);
  const [isTrackingModalVisible, setIsTrackingModalVisible] = useState(false);
  const [formSearch] = Form.useForm();
  const [formStatus] = Form.useForm();
  const [formTracking] = Form.useForm();
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [isAdvancedSearchVisible, setIsAdvancedSearchVisible] = useState(false);

  // Error states for inline display
  const [statusError, setStatusError] = useState("");
  const [trackingError, setTrackingError] = useState("");
  const [processingError, setProcessingError] = useState("");
  const [codPaymentError, setCodPaymentError] = useState("");

  // Order status mapping to Vietnamese
  const orderStatusMap = {
    PENDING: "Chờ xác nhận",
    WAITING_FOR_PAYMENT: "Chờ thanh toán",
    PROCESSING: "Đang xử lý",
    SHIPPED: "Đã gửi hàng",
    DELIVERED: "Đã giao hàng",
    CANCELED: "Đã hủy",
    COMPLETED: "Hoàn thành",
  };

  // Payment status mapping to Vietnamese
  const paymentStatusMap = {
    PENDING: "Chờ thanh toán",
    PAID: "Đã thanh toán",
    CANCELLED: "Đã hủy",
    REFUNDED: "Đã hoàn tiền",
  };

  // Payment method mapping to Vietnamese
  const paymentMethodMap = {
    COD: "Thanh toán khi nhận",
    SEPAY: "Chuyển khoản ngân hàng",
  };

  // Status colors
  const getStatusColor = (status) => {
    const colors = {
      PENDING: "blue",
      WAITING_FOR_PAYMENT: "gold",
      PROCESSING: "orange",
      SHIPPED: "green",
      DELIVERED: "cyan",
      CANCELED: "red",
      COMPLETED: "purple",
    };
    return colors[status] || "default";
  };

  // Get Vietnamese status
  const getVietnameseStatus = (status, type = "order") => {
    if (type === "payment") {
      return paymentStatusMap[status] || status;
    }
    return orderStatusMap[status] || status;
  };

  // Get Vietnamese payment method
  const getVietnamesePaymentMethod = (method) => {
    return paymentMethodMap[method] || method;
  };

  // Fetch provinces
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        setLoadingProvinces(true);
        const res = await provinceService.getAllProvinces();
        setProvinces(res || []);
      } catch (err) {
        message.error("Không thể tải danh sách tỉnh/thành: " + err.message);
      } finally {
        setLoadingProvinces(false);
      }
    };
    fetchProvinces();
  }, []);

  // Handle province change
  const handleProvinceChange = useCallback(async (provinceCode) => {
    formSearch.setFieldsValue({ districtCode: undefined, wardCode: undefined });
    setDistricts([]);
    setWards([]);
    if (provinceCode) {
      try {
        const res = await provinceService.getDistrictsByProvince(provinceCode);
        setDistricts(res || []);
      } catch (err) {
        message.error("Không thể tải danh sách quận/huyện: " + err.message);
      }
    }
  }, [formSearch]);

  // Handle district change
  const handleDistrictChange = useCallback(async (districtCode) => {
    formSearch.setFieldsValue({ wardCode: undefined });
    setWards([]);
    if (districtCode) {
      try {
        const res = await provinceService.getWardsByDistrict(districtCode);
        setWards(res || []);
        if (!res?.length) {
          message.warning("Không tìm thấy phường/xã nào cho quận/huyện này");
        }
      } catch (err) {
        message.error("Không thể tải danh sách phường/xã: " + err.message);
      }
    }
  }, [formSearch]);

  // Handle ward change
  const handleWardChange = useCallback((wardCode) => {
    const selectedWard = wards.find((w) => w.code === wardCode);
    if (wardCode && !selectedWard) {
      message.error("Phường/xã không hợp lệ, vui lòng chọn lại");
      formSearch.setFieldsValue({ wardCode: undefined });
    }
  }, [wards, formSearch]);

  // Fetch orders
  const fetchOrders = useCallback(async (params = searchParams, page = pagination.current, size = pagination.pageSize) => {
    try {
      setLoading(true);
      const response = await adminOrderService.searchOrders(params, page - 1, size);
      setOrders(response.data || []);
      setTotalElements(response.totalElements || 0);
      setPagination(prev => ({ ...prev, total: response.totalElements || 0 }));
    } catch (err) {
      console.error("Lỗi khi tải đơn hàng:", err);
      message.error("Lỗi khi tải danh sách đơn hàng: " + err.message);
      setOrders([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [searchParams, pagination.current, pagination.pageSize]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Handle table change (with sorting)
  const handleTableChange = (newPagination, filters, sorter) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    });
    if (sorter.field && sorter.order) {
      setSearchParams((prev) => ({
        ...prev,
        sort: `${sorter.field},${sorter.order === "ascend" ? "ASC" : "DESC"}`,
      }));
    } else {
      // Clear sort if no sorter
      setSearchParams((prev) => {
        const newParams = { ...prev };
        delete newParams.sort;
        return newParams;
      });
    }
  };

  // Handle search - Updated cho email exact filter
  const handleSearch = (values) => {
    const { dateRange, minTotalAmount, maxTotalAmount, provinceCode, districtCode, wardCode, search, email, status, paymentStatus, paymentMethod, ...rest } = values;
    const selectedProvince = provinces.find((p) => p.code === provinceCode);
    const selectedDistrict = districts.find((d) => d.code === districtCode);
    const selectedWard = wards.find((w) => w.code === wardCode);

    if (provinceCode && !selectedProvince) {
      message.error("Tỉnh không hợp lệ, vui lòng chọn lại");
      return;
    }
    if (districtCode && !selectedDistrict) {
      message.error("Huyện không hợp lệ, vui lòng chọn lại");
      return;
    }
    if (wardCode && !selectedWard) {
      message.error("Xã/phường không hợp lệ, vui lòng chọn lại");
      formSearch.setFieldsValue({ wardCode: undefined });
      return;
    }

    // Trim và lowercase email cho exact match (nếu backend case-sensitive, adjust nếu cần)
    const trimmedEmail = email ? email.trim().toLowerCase() : undefined;

    const newParams = {
      ...rest,
      search: search ? search.trim() : undefined, // Chỉ tên, địa chỉ, SĐT (like)
      email: trimmedEmail, // Exact filter cho email (backend join user.email = email)
      status: status || undefined, // Array if multiple
      paymentStatus: paymentStatus || undefined, // Array if multiple
      paymentMethod: paymentMethod || undefined, // Array if multiple
      startDate: dateRange?.[0] ? dayjs(dateRange[0]).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      endDate: dateRange?.[1] ? dayjs(dateRange[1]).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      minTotalAmount: minTotalAmount || undefined,
      maxTotalAmount: maxTotalAmount || undefined,
      provinceCode: provinceCode ? Number(provinceCode) : undefined,
      districtCode: districtCode ? Number(districtCode) : undefined,
      wardCode: wardCode || undefined,
    };

    // Clean undefined/empty params
    Object.keys(newParams).forEach((key) => {
      if (newParams[key] === undefined || newParams[key] === "" || (Array.isArray(newParams[key]) && newParams[key].length === 0)) {
        delete newParams[key];
      }
    });

    setSearchParams(newParams);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  // Reset search
  const handleResetSearch = () => {
    formSearch.resetFields();
    setSearchParams({});
    setDistricts([]);
    setWards([]);
    setPagination((prev) => ({ ...prev, current: 1 }));
    fetchOrders({}, 1, pagination.pageSize);
  };

  // Show detail modal
  const showDetailModal = async (order) => {
    try {
      const orderDetails = await adminOrderService.getOrderDetails(order.orderId);
      setSelectedOrder(orderDetails);
      // Clear errors when opening modal
      setProcessingError("");
      setCodPaymentError("");
      setIsDetailModalVisible(true);
    } catch (err) {
      message.error("Lỗi khi tải chi tiết đơn hàng: " + err.message);
    }
  };

  // Update status - Updated to set inline error
  const handleUpdateStatus = async (values) => {
    try {
      await adminOrderService.updateOrderStatus(selectedOrder.orderId, values.status);
      message.success("Cập nhật trạng thái thành công.");
      setIsStatusModalVisible(false);
      setStatusError("");  // Clear error
      fetchOrders();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Cập nhật trạng thái thất bại";
      setStatusError(errorMsg);  // Set inline error
      console.error("Status update error:", err);
    }
  };

  // Update tracking - Updated to set inline error
  const handleUpdateTracking = async (values) => {
    try {
      await adminOrderService.addTrackingNumber(selectedOrder.orderId, values.trackingNumber);
      message.success("Cập nhật số tracking thành công.");
      setIsTrackingModalVisible(false);
      setTrackingError("");  // Clear error
      fetchOrders();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Cập nhật số tracking thất bại";
      setTrackingError(errorMsg);  // Set inline error
      console.error("Tracking update error:", err);
    }
  };

  // Confirm processing (for COD) - Updated to set inline error
  const handleConfirmProcessing = async () => {
    try {
      await adminOrderService.confirmProcessing(selectedOrder.orderId);
      message.success("Xác nhận xử lý đơn COD thành công.");
      setProcessingError("");  // Clear error
      setIsDetailModalVisible(false);
      fetchOrders();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Không thể xác nhận xử lý đơn COD";
      setProcessingError(errorMsg);  // Set inline error in detail modal
      console.error("Confirm processing error:", err);
    }
  };

  // Confirm COD payment - Updated to set inline error
  const handleConfirmCodPayment = async () => {
    try {
      await adminOrderService.confirmCodPayment(selectedOrder.orderId);
      message.success("Xác nhận thanh toán COD thành công.");
      setCodPaymentError("");  // Clear error
      setIsDetailModalVisible(false);
      fetchOrders();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Không thể xác nhận thanh toán COD";
      setCodPaymentError(errorMsg);  // Set inline error in detail modal
      console.error("Confirm COD payment error:", err);
    }
  };

  // Check if should show confirm buttons
  const shouldShowConfirmProcessing = () => {
    return selectedOrder?.paymentMethod === "COD" && selectedOrder?.status === "PENDING";
  };

  const shouldShowConfirmCodPayment = () => {
    return selectedOrder?.paymentMethod === "COD" && selectedOrder?.status === "DELIVERED" && selectedOrder?.paymentStatus === "PENDING";
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";
    return dayjs(date).format("DD/MM/YYYY HH:mm");
  };

  // Columns with Vietnamese status, sorting enabled, tooltip for address, compact actions
  const columns = [
    {
      title: "Mã đơn hàng",
      dataIndex: "orderId",
      sorter: true,
      width: 100,
      fixed: "left",
      render: (text) => <Badge status="default" text={<Text strong>{text}</Text>} />,
    },
    {
      title: "Khách hàng",
      dataIndex: "recipientName",
      sorter: true,
      width: 120,
      render: (text) => <Text>{text || "—"}</Text>,
    },
    {
      title: "Email",
      dataIndex: ["user", "email"],
      sorter: true,
      width: 180,
      render: (text) => <Text type="secondary" ellipsis title={text}>{text || "—"}</Text>,
    },
    {
      title: "Phương thức TT",
      dataIndex: "paymentMethod",
      sorter: true,
      width: 140,
      render: (method) => (
        <Tag color="blue">
          {getVietnamesePaymentMethod(method)}
        </Tag>
      ),
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      sorter: true,
      width: 110,
      align: "right",
      render: (amount) => <Text strong style={{ color: "#1890ff" }}>{amount?.toLocaleString("vi-VN") || 0} đ</Text>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      sorter: true,
      width: 120,
      render: (status) => <Tag color={getStatusColor(status)}>{getVietnameseStatus(status)}</Tag>,
    },
    {
      title: "Tracking",
      dataIndex: "trackingNumber",
      sorter: true,
      width: 100,
      render: (text) => <Text type={text ? "success" : "secondary"}>{text || "Chưa có"}</Text>,
    },
    {
      title: "Địa chỉ",
      dataIndex: "fullAddress",
      sorter: true,
      width: 200,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text || "Không có địa chỉ"} placement="topLeft">
          <Text ellipsis style={{ maxWidth: 180 }}>{text || "—"}</Text>
        </Tooltip>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "orderDate",
      sorter: true,
      width: 130,
      render: formatDate,
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 120,
      fixed: "right",
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Xem chi tiết">
            <Button
              type="link"
              icon={<EyeOutlined />}
              onClick={() => showDetailModal(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Cập nhật trạng thái">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => showStatusModal(record)}
              size="small"
            />
          </Tooltip>
          <Tooltip title="Cập nhật tracking">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => showTrackingModal(record)}
              size="small"
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  // Modals
  const showStatusModal = (order) => {
    setSelectedOrder(order);
    formStatus.setFieldsValue({ status: order.status });
    setStatusError("");  // Clear error when opening
    setIsStatusModalVisible(true);
  };

  const showTrackingModal = (order) => {
    setSelectedOrder(order);
    formTracking.setFieldsValue({ trackingNumber: order.trackingNumber || "" });
    setTrackingError("");  // Clear error when opening
    setIsTrackingModalVisible(true);
  };

  return (
    <div style={{ padding: 24, background: "#f0f2f5", minHeight: "100vh" }}>
      <Row gutter={24}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <Title level={3} style={{ margin: 0, color: "#1890ff" }}>
                  📦 Quản lý đơn hàng
                </Title>
                <Badge count={totalElements} style={{ backgroundColor: "#52c41a" }} />
              </Space>
            }
            extra={
              <Space>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => fetchOrders()}
                  loading={loading}
                  size="small"
                >
                  Làm mới
                </Button>
                <Button
                  icon={<ClearOutlined />}
                  onClick={handleResetSearch}
                  size="small"
                >
                  Xóa bộ lọc
                </Button>
                <Button
                  icon={<ExportOutlined />}
                  size="small"
                  onClick={() => message.info("Tính năng export sắp có!")}
                >
                  Xuất Excel
                </Button>
              </Space>
            }
            bordered={false}
            style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
          >
            {/* Search Form */}
            <Collapse ghost defaultActiveKey={["basic"]} onChange={() => setIsAdvancedSearchVisible(!isAdvancedSearchVisible)}>
              <Panel
                header={
                  <Space>
                    <SearchOutlined />
                    <Text strong>Tìm kiếm</Text>
                    <Button
                      type="link"
                      size="small"
                      onClick={() => setIsAdvancedSearchVisible(!isAdvancedSearchVisible)}
                      icon={<FilterOutlined />}
                    />
                  </Space>
                }
                key="basic"
              >
                <Form form={formSearch} onFinish={handleSearch} layout="vertical" size="middle">
                  <Row gutter={16}>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="search" label="Tên khách hàng, địa chỉ hoặc SĐT">
                        <Input placeholder="Tìm theo tên, địa chỉ, SĐT..." prefix={<SearchOutlined />} allowClear />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="email" label="Email khách hàng (exact filter)">
                        <Input 
                          placeholder="Nhập email chính xác, ví dụ: a@gmail.com" 
                          prefix={<CreditCardOutlined />} 
                          allowClear 
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="status" label="Trạng thái đơn hàng">
                        <Select mode="multiple" placeholder="Chọn trạng thái" allowClear>
                          {Object.keys(orderStatusMap).map((status) => (
                            <Option key={status} value={status}>
                              {orderStatusMap[status]}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="paymentStatus" label="Trạng thái thanh toán">
                        <Select mode="multiple" placeholder="Chọn trạng thái TT" allowClear>
                          {Object.keys(paymentStatusMap).map((status) => (
                            <Option key={status} value={status}>
                              {paymentStatusMap[status]}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="paymentMethod" label="Phương thức TT">
                        <Select mode="multiple" placeholder="Chọn phương thức" allowClear>
                          {Object.keys(paymentMethodMap).map((method) => (
                            <Option key={method} value={method}>
                              {paymentMethodMap[method]}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="dateRange" label="Khoảng ngày tạo">
                        <RangePicker
                          format="DD/MM/YYYY"
                          style={{ width: "100%" }}
                          placeholder={["Từ ngày", "Đến ngày"]}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="minTotalAmount" label="Tiền tối thiểu">
                        <InputNumber
                          min={0}
                          style={{ width: "100%" }}
                          placeholder="0 đ"
                          formatter={(value) => `${value?.toLocaleString("vi-VN") || 0} đ`}
                          parser={(value) => value?.replace(/đ|\s/g, "") || 0}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="maxTotalAmount" label="Tiền tối đa">
                        <InputNumber
                          min={0}
                          style={{ width: "100%" }}
                          placeholder="∞ đ"
                          formatter={(value) => `${value?.toLocaleString("vi-VN") || 0} đ`}
                          parser={(value) => value?.replace(/đ|\s/g, "") || 0}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="provinceCode" label="Tỉnh/Thành">
                        <Select
                          placeholder="Chọn tỉnh"
                          onChange={handleProvinceChange}
                          showSearch
                          optionFilterProp="children"
                          loading={loadingProvinces}
                          allowClear
                        >
                          {provinces.map((province) => (
                            <Option key={province.code} value={province.code}>
                              {province.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="districtCode" label="Quận/Huyện">
                        <Select
                          placeholder="Chọn quận/huyện"
                          onChange={handleDistrictChange}
                          showSearch
                          optionFilterProp="children"
                          disabled={!districts.length}
                          allowClear
                        >
                          {districts.map((district) => (
                            <Option key={district.code} value={district.code}>
                              {district.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="wardCode" label="Phường/Xã">
                        <Select
                          placeholder="Chọn phường/xã"
                          onChange={handleWardChange}
                          showSearch
                          optionFilterProp="children"
                          disabled={!wards.length}
                          allowClear
                        >
                          {wards.map((ward) => (
                            <Option key={ward.code} value={ward.code}>
                              {ward.name}
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item>
                        <Space>
                          <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                            Tìm kiếm
                          </Button>
                          <Button htmlType="button" onClick={handleResetSearch} icon={<ClearOutlined />}>
                            Xóa
                          </Button>
                        </Space>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Panel>
            </Collapse>

            {/* Table */}
            <Divider />
            <Spin spinning={loading}>
              <Table
                dataSource={orders}
                columns={columns}
                rowKey="orderId"
                size="small"
                pagination={{
                  ...pagination,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => `${range[0]}-${range[1]} trên ${total} đơn hàng`,
                }}
                onChange={handleTableChange}
                scroll={{ x: 1500, y: 600 }}
                sticky
                bordered
                style={{ borderRadius: 8 }}
              />
            </Spin>
          </Card>
        </Col>
      </Row>

      {/* Detail Modal */}
      <Modal
        title={<Title level={4}>Chi tiết đơn hàng #{selectedOrder?.orderId}</Title>}
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={null}
        width={1000}
        bodyStyle={{ padding: "24px" }}
      >
        {selectedOrder && (
          <>
            <Row gutter={24}>
              <Col span={12}>
                <Card title="Thông tin cơ bản" size="small" bordered={false}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div><Text strong>Khách hàng:</Text> <Text>{selectedOrder.recipientName || "—"}</Text></div>
                    <div><Text strong>Email:</Text> <Text type="secondary">{selectedOrder.user?.email || "—"}</Text></div>
                    <div><Text strong>Tổng tiền:</Text> <Text strong style={{ color: "#1890ff" }}>{selectedOrder.totalAmount?.toLocaleString("vi-VN") || 0} đ</Text></div>
                    <div><Text strong>Trạng thái:</Text> <Tag color={getStatusColor(selectedOrder.status)}>{getVietnameseStatus(selectedOrder.status)}</Tag></div>
                    <div><Text strong>Tracking:</Text> <Text type="success">{selectedOrder.trackingNumber || "Chưa có"}</Text></div>
                    <div><Text strong>Phương thức TT:</Text> <Text>{getVietnamesePaymentMethod(selectedOrder.paymentMethod) || "—"}</Text></div>
                    <div><Text strong>Trạng thái TT:</Text> <Text>{getVietnameseStatus(selectedOrder.paymentStatus, "payment")}</Text></div>
                  </Space>
                </Card>
              </Col>
              <Col span={12}>
                <Card title="Thông tin giao hàng" size="small" bordered={false}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div><Text strong>Ngày tạo:</Text> <Text>{formatDate(selectedOrder.orderDate)}</Text></div>
                    <div><Text strong>Địa chỉ:</Text> <Text ellipsis title={selectedOrder.fullAddress}>{selectedOrder.fullAddress || "—"}</Text></div>
                    <div><Text strong>Ghi chú:</Text> <Text type="secondary">{selectedOrder.notes || "Không có"}</Text></div>
                  </Space>
                </Card>
              </Col>
              <Col span={24}>
                <Card title="Danh sách sản phẩm" size="small" bordered={false}>
                  {selectedOrder.items?.length > 0 ? (
                    <Row gutter={16}>
                      {selectedOrder.items.map((item) => (
                        <Col xs={24} sm={12} md={8} key={item.orderItemId}>
                          <Card
                            cover={
                              <Image
                                src={item.productImageUrl || "https://via.placeholder.com/200x150"}
                                alt={item.productName}
                                style={{ height: 150, objectFit: "cover" }}
                              />
                            }
                            size="small"
                          >
                            <Card.Meta
                              title={<Text strong>{item.productName}</Text>}
                              description={
                                <Space direction="vertical" size={0} style={{ display: "flex", fontSize: "12px" }}>
                                  <Text type="secondary">Số lượng: {item.quantity}</Text>
                                  <Text type="secondary">Giá: {item.price?.toLocaleString("vi-VN") || 0} đ</Text>
                                  <Text type="secondary">Kích thước: {item.size || "—"}</Text>
                                </Space>
                              }
                            />
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  ) : (
                    <Text type="secondary">Không có sản phẩm</Text>
                  )}
                </Card>
              </Col>
            </Row>

            {/* Action Buttons for COD with Inline Errors */}
            {shouldShowConfirmProcessing() && (
              <Row gutter={24}>
                <Col span={24}>
                  <Card title="Hành động nhanh (COD)" size="small" bordered={false}>
                    <Space>
                      <Button
                        type="primary"
                        icon={<CheckCircleOutlined />}
                        onClick={handleConfirmProcessing}
                      >
                        Xác nhận xử lý đơn COD
                      </Button>
                    </Space>
                    {processingError && (
                      <Alert
                        message="Lỗi"
                        description={processingError}
                        type="error"
                        showIcon
                        style={{ marginTop: 12 }}
                      />
                    )}
                  </Card>
                </Col>
              </Row>
            )}
            {shouldShowConfirmCodPayment() && (
              <Row gutter={24}>
                <Col span={24}>
                  <Card title="Hành động nhanh (COD)" size="small" bordered={false}>
                    <Space>
                      <Button
                        type="primary"
                        icon={<CheckCircleOutlined />}
                        onClick={handleConfirmCodPayment}
                      >
                        Xác nhận thanh toán COD
                      </Button>
                    </Space>
                    {codPaymentError && (
                      <Alert
                        message="Lỗi"
                        description={codPaymentError}
                        type="error"
                        showIcon
                        style={{ marginTop: 12 }}
                      />
                    )}
                  </Card>
                </Col>
              </Row>
            )}
          </>
        )}
      </Modal>

      {/* Status Modal with Inline Error */}
      <Modal
        title={<Title level={5}>Cập nhật trạng thái #{selectedOrder?.orderId}</Title>}
        open={isStatusModalVisible}
        onCancel={() => setIsStatusModalVisible(false)}
        onOk={() => formStatus.submit()}
        okText="Cập nhật"
        okType="primary"
        cancelText="Hủy"
      >
        <Form form={formStatus} layout="vertical" onFinish={handleUpdateStatus}>
          <Form.Item name="status" label="Trạng thái mới" rules={[{ required: true }]}>
            <Select placeholder="Chọn trạng thái">
              {Object.keys(orderStatusMap).map((status) => (
                <Option key={status} value={status}>
                  {orderStatusMap[status]}
                </Option>
              ))}
            </Select>
          </Form.Item>
          {statusError && (
            <Alert
              message="Lỗi cập nhật"
              description={statusError}
              type="error"
              showIcon
            />
          )}
        </Form>
      </Modal>

      {/* Tracking Modal with Inline Error */}
      <Modal
        title={<Title level={5}>Cập nhật tracking #{selectedOrder?.orderId}</Title>}
        open={isTrackingModalVisible}
        onCancel={() => setIsTrackingModalVisible(false)}
        onOk={() => formTracking.submit()}
        okText="Cập nhật"
        okType="primary"
        cancelText="Hủy"
      >
        <Form form={formTracking} layout="vertical" onFinish={handleUpdateTracking}>
          <Form.Item name="trackingNumber" label="Số tracking" rules={[{ required: true }]}>
            <Input placeholder="Nhập số tracking (VD: GHN123456)" />
          </Form.Item>
          {trackingError && (
            <Alert
              message="Lỗi cập nhật"
              description={trackingError}
              type="error"
              showIcon
            />
          )}
        </Form>
      </Modal>

      <style jsx>{`
        .ant-card { border-radius: 12px !important; }
        .ant-table-thead > tr > th { background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%) !important; font-weight: 600; }
        .ant-table-row:hover { background: #e6f7ff !important; }
        .ant-form-item-label > label { font-weight: 500; color: #262626; }
        .ant-select-selector, .ant-input, .ant-input-number { border-radius: 8px !important; border: 1px solid #d9d9d9; }
        .ant-btn { border-radius: 8px !important; }
      `}</style>
    </div>
  );
};

export default AdminOrderListPage;