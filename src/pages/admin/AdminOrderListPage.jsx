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
  Steps,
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
  ClockCircleOutlined, // NEW: Icon for waiting
  LoadingOutlined, // NEW: Icon for processing
  TruckOutlined, // NEW: Icon for shipped
  HomeOutlined, // NEW: Icon for delivered
  CheckOutlined, // NEW: Icon for completed
  CloseCircleOutlined, // NEW: Icon for canceled
} from "@ant-design/icons";
import adminOrderService from "../../api/admin/adminOrderService";
import dayjs from "dayjs";
import provinceService from "../../api/provinceService";

const { Option } = Select;
const { RangePicker } = DatePicker;
const { Title, Text } = Typography;
const { Panel } = Collapse;
const { Step } = Steps;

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
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [isAdvancedSearchVisible, setIsAdvancedSearchVisible] = useState(false);

  // Error states for inline display
  const [statusError, setStatusError] = useState("");
  const [trackingError, setTrackingError] = useState("");
  const [processingError, setProcessingError] = useState("");
  const [codPaymentError, setCodPaymentError] = useState("");

  // Status steps and possibles
  const [statusSteps, setStatusSteps] = useState([]);
  const [possibleStatuses, setPossibleStatuses] = useState([]);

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

  // UPDATED: Icon mapping for steps with proposed icons
  const statusIconMap = {
    PENDING: <ClockCircleOutlined />,
    WAITING_FOR_PAYMENT: <CreditCardOutlined />,
    PROCESSING: <LoadingOutlined spin />,
    SHIPPED: <TruckOutlined />,
    DELIVERED: <HomeOutlined />,
    COMPLETED: <CheckCircleOutlined />,
    CANCELED: <CloseCircleOutlined />,
  };

  // Get steps based on payment method - OPTIMIZED: Add icons and descriptions
  const getStatusSteps = (paymentMethod, currentStatus) => {
    const steps = [];
    if (paymentMethod === "COD") {
      steps.push({ 
        title: orderStatusMap.PENDING, 
        icon: statusIconMap.PENDING,
        description: "Đơn hàng mới tạo, chờ admin xác nhận." 
      });
      steps.push({ 
        title: orderStatusMap.PROCESSING, 
        icon: statusIconMap.PROCESSING,
        description: "Chuẩn bị và xử lý hàng hóa." 
      });
    } else if (paymentMethod === "SEPAY") {
      steps.push({ 
        title: orderStatusMap.WAITING_FOR_PAYMENT, 
        icon: statusIconMap.WAITING_FOR_PAYMENT,
        description: "Chờ khách thanh toán qua chuyển khoản." 
      });
      steps.push({ 
        title: orderStatusMap.PROCESSING, 
        icon: statusIconMap.PROCESSING,
        description: "Xử lý sau khi nhận thanh toán." 
      });
    }
    // Common steps with icons and descriptions
    steps.push(
      { 
        title: orderStatusMap.SHIPPED, 
        icon: statusIconMap.SHIPPED,
        description: "Hàng đã giao cho đơn vị vận chuyển." 
      },
      { 
        title: orderStatusMap.DELIVERED, 
        icon: statusIconMap.DELIVERED,
        description: "Hàng đã giao thành công đến khách." 
      },
      { 
        title: orderStatusMap.COMPLETED, 
        icon: statusIconMap.COMPLETED,
        description: "Đơn hàng hoàn tất." 
      }
    );

    // Find current step index
    let currentIndex = steps.findIndex(step => {
      const statusKey = Object.keys(orderStatusMap).find(key => orderStatusMap[key] === step.title);
      return statusKey === currentStatus;
    });
    if (currentIndex === -1) currentIndex = 0; // Default to first if not found

    return { steps, current: Math.max(0, currentIndex) };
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

  // UPDATED: Status colors based on proposal (avoid harsh colors, slightly bolder for contrast on white bg)
  const getStatusColor = (status) => {
    const colors = {
      PENDING: "#faad14", // Soft orange-gold
      WAITING_FOR_PAYMENT: "#13c2c2", // Teal-cyan, neutral
      PROCESSING: "#1890ff", // AntD blue, professional
      SHIPPED: "#722ed1", // Deep purple for intermediate
      DELIVERED: "#52c41a", // Green for success/delivery
      CANCELED: "#ff4d4f", // Soft red, not #ff0000
      COMPLETED: "#52c41a", // Green for completion
    };
    return colors[status] || "#d9d9d9"; // Default soft gray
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

  // Map backend error to friendly message
  const mapStatusError = (errorMsg) => {
    if (errorMsg.includes("Không thể chuyển từ")) {
      return errorMsg; // Already friendly Vietnamese
    } else if (errorMsg.includes("Invalid transition")) {
      return "Không thể chuyển sang trạng thái này. Vui lòng chọn trạng thái hợp lệ theo quy trình đơn hàng.";
    } else if (errorMsg.includes("Invalid status")) {
      return "Trạng thái không hợp lệ. Vui lòng chọn lại.";
    } else if (errorMsg.includes("Không tìm thấy")) {
      return "Không tìm thấy đơn hàng. Vui lòng thử lại.";
    }
    return "Có lỗi xảy ra khi cập nhật trạng thái. Vui lòng thử lại.";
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

  // Fetch unique emails
  useEffect(() => {
    const fetchEmails = async () => {
      try {
        setLoadingEmails(true);
        const res = await adminOrderService.getUniqueUserEmails();
        setEmails(res || []);
      } catch (err) {
        message.error("Không thể tải danh sách email: " + err.message);
        setEmails([]);
      } finally {
        setLoadingEmails(false);
      }
    };
    fetchEmails();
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
      setSearchParams((prev) => {
        const newParams = { ...prev };
        delete newParams.sort;
        return newParams;
      });
    }
  };

  // Handle search
  const handleSearch = (values) => {
    const { dateRange, minTotalAmount, maxTotalAmount, provinceCode, districtCode, wardCode, search, emails, status, paymentStatus, paymentMethod, ...rest } = values;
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

    const newParams = {
      ...rest,
      search: search ? search.trim() : undefined,
      emails: emails || undefined,
      status: status || undefined,
      paymentStatus: paymentStatus || undefined,
      paymentMethod: paymentMethod || undefined,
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
      setProcessingError("");
      setCodPaymentError("");
      setIsDetailModalVisible(true);
    } catch (err) {
      message.error("Lỗi khi tải chi tiết đơn hàng: " + err.message);
    }
  };

  // Fetch possible statuses
  const fetchPossibleStatuses = useCallback(async (orderId, paymentMethod, currentStatus) => {
    try {
      const res = await adminOrderService.getPossibleStatuses(orderId);
      setPossibleStatuses(res || []);
      // Set steps based on payment method and current status
      const { steps, current } = getStatusSteps(paymentMethod, currentStatus);
      setStatusSteps(steps);
      // Note: current is used in Steps component
    } catch (err) {
      console.error("Lỗi tải possible statuses:", err);
      setPossibleStatuses([]);
      setStatusSteps([]);
    }
  }, []);

  // Update status
  const handleUpdateStatus = async (values) => {
    try {
      await adminOrderService.updateOrderStatus(selectedOrder.orderId, values.status);
      message.success("Cập nhật trạng thái thành công.");
      setIsStatusModalVisible(false);
      setStatusError("");
      fetchOrders();
    } catch (err) {
      const backendMsg = err.response?.data?.message || err.message || "Cập nhật trạng thái thất bại";
      const friendlyError = mapStatusError(backendMsg);
      setStatusError(friendlyError);
      console.error("Status update error:", err);
    }
  };

  // Update tracking
  const handleUpdateTracking = async (values) => {
    try {
      await adminOrderService.addTrackingNumber(selectedOrder.orderId, values.trackingNumber);
      message.success("Cập nhật số tracking thành công.");
      setIsTrackingModalVisible(false);
      setTrackingError("");
      fetchOrders();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Cập nhật số tracking thất bại";
      setTrackingError(errorMsg);
      console.error("Tracking update error:", err);
    }
  };

  // Confirm processing (for COD)
  const handleConfirmProcessing = async () => {
    try {
      await adminOrderService.confirmProcessing(selectedOrder.orderId);
      message.success("Xác nhận xử lý đơn COD thành công.");
      setProcessingError("");
      setIsDetailModalVisible(false);
      fetchOrders();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Không thể xác nhận xử lý đơn COD";
      setProcessingError(errorMsg);
      console.error("Confirm processing error:", err);
    }
  };

  // Confirm COD payment
  const handleConfirmCodPayment = async () => {
    try {
      await adminOrderService.confirmCodPayment(selectedOrder.orderId);
      message.success("Xác nhận thanh toán COD thành công.");
      setCodPaymentError("");
      setIsDetailModalVisible(false);
      fetchOrders();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Không thể xác nhận thanh toán COD";
      setCodPaymentError(errorMsg);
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

  // Format currency
  const formatCurrency = (amount) => {
    return amount ? `${amount.toLocaleString("vi-VN")} đ` : "0 đ";
  };

  // Columns - FIXED: Use deliveryAddress for snapshot (immutable address at order creation)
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
      dataIndex: "deliveryAddress", // FIXED: Use deliveryAddress snapshot instead of fullAddress to avoid profile updates affecting display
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
  const showStatusModal = async (order) => {
    setSelectedOrder(order);
    formStatus.setFieldsValue({ status: order.status });
    setStatusError("");
    await fetchPossibleStatuses(order.orderId, order.paymentMethod, order.status);
    setIsStatusModalVisible(true);
  };

  const showTrackingModal = (order) => {
    setSelectedOrder(order);
    formTracking.setFieldsValue({ trackingNumber: order.trackingNumber || "" });
    setTrackingError("");
    setIsTrackingModalVisible(true);
  };

  // Current step for Steps
  const currentStep = statusSteps.length > 0 ? statusSteps.findIndex(step => {
    const statusKey = Object.keys(orderStatusMap).find(key => orderStatusMap[key] === step.title);
    return statusKey === selectedOrder?.status;
  }) : 0;

  // NEW: Get current status key for highlighting
  const getCurrentStatusKey = () => {
    return selectedOrder?.status || "PENDING";
  };

  // NEW: Check if COD DELIVERED PENDING for note in status modal
  const isCodDeliveredPending = () => {
    return selectedOrder?.paymentMethod === "COD" && 
           selectedOrder?.status === "DELIVERED" && 
           selectedOrder?.paymentStatus === "PENDING";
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
                      <Form.Item name="emails" label="Email khách hàng (chọn nhiều)">
                        <Select 
                          mode="multiple"
                          placeholder="Chọn email(s) từ danh sách"
                          loading={loadingEmails}
                          options={emails}
                          allowClear
                          style={{ width: "100%" }}
                          filterOption={(input, option) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                          }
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

      {/* Detail Modal - UPDATED: Full info with financial breakdown, label, street, fullAddress */}
      <Modal
        title={<Title level={4}>Chi tiết đơn hàng #{selectedOrder?.orderId}</Title>}
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={null}
        width={1200}
        bodyStyle={{ padding: "24px" }}
      >
        {selectedOrder && (
          <>
            <Row gutter={24}>
              {/* UPDATED: Left column - Order & Financial Summary */}
              <Col span={12}>
                <Card title="Tóm tắt đơn hàng" size="small" bordered={false}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div><Text strong>Mã đơn:</Text> <Text>{selectedOrder.orderId}</Text></div>
                    <div><Text strong>Ngày tạo:</Text> <Text>{formatDate(selectedOrder.orderDate)}</Text></div>
                    <div><Text strong>Trạng thái:</Text> <Tag color={getStatusColor(selectedOrder.status)}>{getVietnameseStatus(selectedOrder.status)}</Tag></div>
                    <div><Text strong>Phương thức TT:</Text> <Text>{getVietnamesePaymentMethod(selectedOrder.paymentMethod)}</Text></div>
                    <div><Text strong>Trạng thái TT:</Text> <Tag color={getStatusColor(selectedOrder.paymentStatus, "payment")}>{getVietnameseStatus(selectedOrder.paymentStatus, "payment")}</Tag></div>
                    <div><Text strong>Tracking:</Text> <Text type={selectedOrder.trackingNumber ? "success" : "secondary"}>{selectedOrder.trackingNumber || "Chưa có"}</Text></div>
                    <div><Text strong>Label địa chỉ:</Text> <Text>{selectedOrder.label || "—"}</Text></div>
                    <div><Text strong>Ghi chú:</Text> <Text type="secondary">{selectedOrder.notes || "Không có"}</Text></div>
                  </Space>
                </Card>

                {/* NEW: Financial Breakdown Card */}
                <Card title="Tài chính" size="small" bordered={false} style={{ marginTop: 16 }}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <Text>Tạm tính:</Text> <Text>{formatCurrency(selectedOrder.originalTotalAmount)}</Text>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <Text>Phí ship:</Text> <Text>{formatCurrency(selectedOrder.shippingFee)}</Text>
                    </div>
                    {selectedOrder.couponCode && (
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#52c41a" }}>
                        <Text>Mã giảm: {selectedOrder.couponCode}</Text> <Text strong>-{formatCurrency(selectedOrder.discountAmount)}</Text>
                      </div>
                    )}
                    <Divider style={{ margin: "8px 0" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: "16px", color: "#1890ff" }}>
                      <Text>Tổng tiền:</Text> <Text strong>{formatCurrency(selectedOrder.totalAmount)}</Text>
                    </div>
                  </Space>
                </Card>
              </Col>

              {/* UPDATED: Middle column - Customer Info */}
              <Col span={12}>
                <Card title="Thông tin khách hàng" size="small" bordered={false}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div><Text strong>Tên người nhận:</Text> <Text>{selectedOrder.recipientName || "—"}</Text></div>
                    <div><Text strong>SĐT:</Text> <Text>{selectedOrder.phone || "—"}</Text></div>
                    <div><Text strong>Email:</Text> <Text type="secondary">{selectedOrder.user?.email || "—"}</Text></div>
                    <div><Text strong>User ID:</Text> <Text>{selectedOrder.user?.userId || "—"}</Text></div>
                  </Space>
                </Card>

                {/* UPDATED: Delivery Address Card with street/fullAddress */}
                <Card title="Địa chỉ giao hàng" size="small" bordered={false} style={{ marginTop: 16 }}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    {/* <div><Text strong>Địa chỉ chi tiết:</Text> <Text>{selectedOrder.street || "—"}</Text></div> */}
                    <div><Text strong>Địa chỉ đầy đủ:</Text> <Tooltip title={selectedOrder.fullAddress}><Text ellipsis>{selectedOrder.fullAddress || "—"}</Text></Tooltip></div>
                    {/* <div><Text strong>Snapshot giao hàng:</Text> <Tooltip title={selectedOrder.deliveryAddress}><Text ellipsis type="secondary">{selectedOrder.deliveryAddress || "—"}</Text></Tooltip></div> */}
                  </Space>
                </Card>
              </Col>

              {/* UPDATED: Right column - Payment/QR if SEPAY */}
              {/* <Col span={8}>
                <Card title="Thông tin thanh toán" size="small" bordered={false}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    {selectedOrder.paymentMethod === "SEPAY" && selectedOrder.qrCodeUrl && (
                      <>
                        <div><Text strong>QR Code:</Text></div>
                        <Image src={selectedOrder.qrCodeUrl} width={150} preview={false} />
                        <div><Text strong>Thông tin TK:</Text></div>
                        {selectedOrder.bankInfo && Object.entries(selectedOrder.bankInfo).map(([key, value]) => (
                          <div key={key}><Text type="secondary">{key}: {value}</Text></div>
                        ))}
                      </>
                    )}
                    {selectedOrder.paymentMethod === "SEPAY" && !selectedOrder.qrCodeUrl && (
                      <Alert message="Không có thông tin QR (đơn đã xử lý)" type="info" />
                    )}
                  </Space>
                </Card>
              </Col> */}
            </Row>

            {/* UPDATED: Full width Items Card */}
            <Col span={24} style={{ marginTop: 24 }}>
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
                                <Text type="secondary">Giá: {formatCurrency(item.price)}</Text>
                                <Text type="secondary">Kích thước: {item.size || "—"}</Text>
                                <Text type="secondary">Product ID: {item.productId}</Text>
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

            {/* Action Buttons for COD */}
            {shouldShowConfirmProcessing() && (
              <Row gutter={24} style={{ marginTop: 24 }}>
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
              <Row gutter={24} style={{ marginTop: 24 }}>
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

      {/* Status Modal with Dynamic Steps - UPDATED: Smaller width=800 */}
      <Modal
        title={
          <Space>
            <Title level={5}>Cập nhật trạng thái #{selectedOrder?.orderId}</Title>
            <Tag color={getStatusColor(selectedOrder?.status)}>
              {getVietnameseStatus(selectedOrder?.status)}
            </Tag>
            <Tag color="blue">{getVietnamesePaymentMethod(selectedOrder?.paymentMethod)}</Tag>
          </Space>
        }
        open={isStatusModalVisible}
        onCancel={() => setIsStatusModalVisible(false)}
        onOk={() => formStatus.submit()}
        okText="Cập nhật"
        okType="primary"
        cancelText="Hủy"
        width={800} // 👈 UPDATED: Smaller modal
        bodyStyle={{ padding: "24px" }} // 👈 Reduced padding for compactness
      >
        {/* NEW: Clear current status indicator */}
        {selectedOrder && (
          <Alert
            message={
              <Space>
                <Text strong style={{ color: getStatusColor(selectedOrder.status) }}>
                  Hiện tại: {getVietnameseStatus(selectedOrder.status)}
                </Text>
                <Tag color={getStatusColor(selectedOrder.status)}>
                  {statusIconMap[selectedOrder.status]}
                </Tag>
              </Space>
            }
            type="info"
            showIcon
            style={{ marginBottom: 16 }} // 👈 Reduced margin
          />
        )}

        {/* NEW: Note for COD DELIVERED PENDING - UX improvement without changing logic */}
        {isCodDeliveredPending() && (
          <Alert
            message="Lưu ý"
            description="Khi chọn 'Hoàn thành', hệ thống sẽ tự động xác nhận thanh toán COD (chuyển sang Đã thanh toán)."
            type="warning"
            showIcon
            style={{ marginBottom: 16 }} // 👈 Reduced margin
          />
        )}

        {/* OPTIMIZED: Dynamic Steps with icons and descriptions, enhanced spacing, colors, and animation */}
        {statusSteps.length > 0 && (
          <div style={{ marginBottom: 24, padding: "16px", background: "#fafafa", borderRadius: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}> {/* 👈 Compact styling */}
            <Steps 
              current={currentStep} 
              items={statusSteps.map((step, index) => {
                const statusKey = Object.keys(orderStatusMap).find(key => orderStatusMap[key] === step.title);
                const stepColor = getStatusColor(statusKey);
                const iconColor = index < currentStep ? "#52c41a" : (index === currentStep ? stepColor : "#bfbfbf");
                const titleColor = index === currentStep ? stepColor : (index < currentStep ? "#52c41a" : "#8c8c8c");
                const descColor = index === currentStep ? stepColor : (index < currentStep ? "#52c41a" : "#bfbfbf");

                return {
                  title: (
                    <div style={{ 
                      fontSize: "14px", // 👈 Slightly smaller font
                      fontWeight: index === currentStep ? "bold" : "normal",
                      color: titleColor,
                      textShadow: index === currentStep ? `0 0 3px ${stepColor}40` : "none", // Subtle glow for current
                    }}>
                      {step.title}
                    </div>
                  ),
                  icon: index < currentStep 
                    ? <CheckOutlined style={{ color: iconColor, fontSize: "16px" }} />  // 👈 Smaller icon
                    : React.cloneElement(step.icon, { style: { color: iconColor, fontSize: "16px" } }),
                  description: (
                    <div style={{ 
                      fontSize: "12px",  // 👈 Smaller desc
                      color: descColor,
                      marginTop: "2px",
                      padding: "4px 8px",  // 👈 Compact padding
                      background: index === currentStep ? `${stepColor}10` : "transparent",
                      borderRadius: "4px",
                      borderLeft: `2px solid ${index === currentStep ? stepColor : (index < currentStep ? "#52c41a" : "transparent")}`,  // 👈 Thinner border
                    }}>
                      {step.description}
                    </div>
                  ),
                  status: index < currentStep ? 'finish' : (index === currentStep ? 'process' : 'wait'),
                };
              })} 
              size="small" // 👈 Smaller steps
              labelPlacement="vertical" // Vertical layout for more space between steps
              style={{ 
                margin: "0 auto", 
                maxWidth: "600px",  // 👈 Narrower container
                padding: "0 10px" // 👈 Reduced padding
              }} 
            />
          </div>
        )}

        <Form form={formStatus} layout="vertical" onFinish={handleUpdateStatus}>
          <Form.Item 
            name="status" 
            label={
              <Space>
                <Text strong>Chọn trạng thái tiếp theo</Text>
                <Text type="secondary">(Chỉ các trạng thái hợp lệ được hiển thị)</Text>
              </Space>
            } 
            rules={[{ required: true }]}
          >
            {/* UPDATED: Medium Select with middle size */}
            <Select 
              placeholder="Chọn trạng thái hợp lệ tiếp theo" 
              size="middle" // 👈 Medium size
              style={{ width: "100%" }}
            >
              {possibleStatuses.map((status) => (
                <Option key={status} value={status}>
                  <Space>
                    {React.cloneElement(statusIconMap[status], { style: { color: getStatusColor(status), marginRight: 8 } })}
                    {orderStatusMap[status]}
                  </Space>
                </Option>
              ))}
            </Select>
            {possibleStatuses.length === 0 && (
              <Text type="danger">Không có trạng thái hợp lệ nào. Đơn hàng có thể đã hoàn thành hoặc bị hủy.</Text>
            )}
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

      {/* Tracking Modal */}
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
        /* ENHANCED: Highlight current step in Steps with subtle glow and no full background on icon */
        .ant-steps-item-process .ant-steps-item-title { 
          font-weight: bold; 
          animation: pulse 2s infinite; /* Gentle pulse animation */
        }
        .ant-steps-item-process .ant-steps-item-icon { 
          border-color: transparent !important; /* No border for clean look */
        }
        .ant-steps-item-process .ant-steps-item-icon > .ant-steps-icon { 
          background: transparent !important; /* No background fill, only icon color */
          animation: glow 1.5s ease-in-out infinite alternate; /* Subtle glow on icon */
          border-radius: 0 !important; /* Remove circle bg */
        }
        .ant-steps-item-finish .ant-steps-item-icon > .ant-steps-icon {
          background: transparent !important; /* No background for finished icons */
          border-radius: 0 !important;
        }
        .ant-steps-item-wait .ant-steps-item-title {
          color: #8c8c8c !important;
        }
        /* Add spacing between steps */
        .ant-steps-item {
          margin-bottom: 16px !important; /* 👈 Reduced vertical spacing for compactness */
          padding: 0 12px !important; /* 👈 Reduced horizontal padding */
        }
        .ant-steps-item-tail {
          padding: 0 16px !important; /* 👈 Slightly narrower tail */
        }
        /* Keyframes for subtle animations */
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.8; } /* Softer pulse to avoid eye strain */
          100% { opacity: 1; }
        }
        @keyframes glow {
          from { box-shadow: 0 0 3px rgba(24, 144, 255, 0.3); } /* Subtle glow, lighter */
          to { box-shadow: 0 0 8px rgba(24, 144, 255, 0.5); }
        }
        /* Smaller overall steps container for better visibility in compact modal */
        .ant-steps {
          font-size: 14px !important; /* 👈 Smaller font */
        }
        .ant-steps-item-description {
          font-size: 12px !important; /* 👈 Smaller desc */
          line-height: 1.3 !important;
        }
        /* Ensure icon colors are applied without full wrap */
        .ant-steps-item-icon .anticon {
          background: none !important;
          border: none !important;
        }
      `}</style>
    </div>
  );
};

export default AdminOrderListPage;