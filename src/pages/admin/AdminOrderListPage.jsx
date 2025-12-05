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
  CheckCircleOutlined,
  ClockCircleOutlined,
  LoadingOutlined,
  TruckOutlined,
  HomeOutlined,
  CheckOutlined,
  CloseCircleOutlined,
} from "@ant-design/icons";
import adminOrderService from "../../api/admin/adminOrderService";
import dayjs from "dayjs";
import provinceService from "../../api/provinceService";
import ExportExcelButton from "../admin/ExportExcelButton"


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
  const [wards, setWards] = useState([]);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [isAdvancedSearchVisible, setIsAdvancedSearchVisible] = useState(false);

  const [statusError, setStatusError] = useState("");
  const [trackingError, setTrackingError] = useState("");
  const [processingError, setProcessingError] = useState("");
  const [codPaymentError, setCodPaymentError] = useState("");

  const [statusSteps, setStatusSteps] = useState([]);
  const [possibleStatuses, setPossibleStatuses] = useState([]);

  const orderStatusMap = {
    PENDING: "Chờ xác nhận",
    WAITING_FOR_PAYMENT: "Chờ thanh toán",
    PROCESSING: "Đang xử lý",
    SHIPPED: "Đã gửi hàng",
    DELIVERED: "Đã giao hàng",
    CANCELED: "Đã hủy",
    COMPLETED: "Hoàn thành",
  };

  const statusIconMap = {
    PENDING: <ClockCircleOutlined />,
    WAITING_FOR_PAYMENT: <CreditCardOutlined />,
    PROCESSING: <LoadingOutlined spin />,
    SHIPPED: <TruckOutlined />,
    DELIVERED: <HomeOutlined />,
    COMPLETED: <CheckCircleOutlined />,
    CANCELED: <CloseCircleOutlined />,
  };

  const getStatusSteps = (paymentMethod, currentStatus) => {
    const steps = [];
    if (paymentMethod === "COD") {
      steps.push({ title: orderStatusMap.PENDING, icon: statusIconMap.PENDING, description: "Đơn hàng mới tạo, chờ admin xác nhận." });
      steps.push({ title: orderStatusMap.PROCESSING, icon: statusIconMap.PROCESSING, description: "Chuẩn bị và xử lý hàng hóa." });
    } else if (paymentMethod === "SEPAY") {
      steps.push({ title: orderStatusMap.WAITING_FOR_PAYMENT, icon: statusIconMap.WAITING_FOR_PAYMENT, description: "Chờ khách thanh toán qua chuyển khoản." });
      steps.push({ title: orderStatusMap.PROCESSING, icon: statusIconMap.PROCESSING, description: "Xử lý sau khi nhận thanh toán." });
    }
    steps.push(
      { title: orderStatusMap.SHIPPED, icon: statusIconMap.SHIPPED, description: "Hàng đã giao cho đơn vị vận chuyển." },
      { title: orderStatusMap.DELIVERED, icon: statusIconMap.DELIVERED, description: "Hàng đã giao thành công đến khách." },
      { title: orderStatusMap.COMPLETED, icon: statusIconMap.COMPLETED, description: "Đơn hàng hoàn tất." }
    );

    let currentIndex = steps.findIndex(step => {
      const statusKey = Object.keys(orderStatusMap).find(key => orderStatusMap[key] === step.title);
      return statusKey === currentStatus;
    });
    if (currentIndex === -1) currentIndex = 0;

    return { steps, current: Math.max(0, currentIndex) };
  };

  const paymentStatusMap = { PENDING: "Chờ thanh toán", PAID: "Đã thanh toán", CANCELLED: "Đã hủy", REFUNDED: "Đã hoàn tiền" };
  const paymentMethodMap = { COD: "Thanh toán khi nhận", SEPAY: "Chuyển khoản ngân hàng" };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: "#faad14",
      WAITING_FOR_PAYMENT: "#13c2c2",
      PROCESSING: "#1890ff",
      SHIPPED: "#722ed1",
      DELIVERED: "#52c41a",
      CANCELED: "#ff4d4f",
      COMPLETED: "#52c41a",
    };
    return colors[status] || "#d9d9d9";
  };

  const getVietnameseStatus = (status, type = "order") => {
    if (type === "payment") return paymentStatusMap[status] || status;
    return orderStatusMap[status] || status;
  };

  const getVietnamesePaymentMethod = (method) => paymentMethodMap[method] || method;

  const mapStatusError = (errorMsg) => {
    if (errorMsg.includes("Không thể chuyển từ")) return errorMsg;
    if (errorMsg.includes("Invalid transition")) return "Không thể chuyển sang trạng thái này. Vui lòng chọn trạng thái hợp lệ theo quy trình đơn hàng.";
    if (errorMsg.includes("Invalid status")) return "Trạng thái không hợp lệ. Vui lòng chọn lại.";
    return "Có lỗi xảy ra khi cập nhật trạng thái. Vui lòng thử lại.";
  };

  // Load provinces & emails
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

  const handleProvinceChange = useCallback(async (provinceCode) => {
    formSearch.setFieldsValue({ wardCode: undefined });
    setWards([]);
    if (provinceCode) {
      try {
        const res = await provinceService.getWardsByProvince(provinceCode);
        setWards(res || []);
      } catch (err) {
        message.error("Không thể tải danh sách phường/xã: " + err.message);
      }
    }
  }, [formSearch]);

  const handleWardChange = useCallback((wardCode) => {
    const selectedWard = wards.find((w) => w.code === wardCode);
    if (wardCode && !selectedWard) {
      message.error("Phường/xã không hợp lệ, vui lòng chọn lại");
      formSearch.setFieldsValue({ wardCode: undefined });
    }
  }, [wards, formSearch]);

  const fetchOrders = useCallback(async (params = searchParams, page = pagination.current, size = pagination.pageSize) => {
    try {
      setLoading(true);
      const response = await adminOrderService.searchOrders(params, page - 1, size);
      setOrders(response.data || []);
      setTotalElements(response.totalElements || 0);
      setPagination(prev => ({ ...prev, total: response.totalElements || 0 }));
    } catch (err) {
      message.error("Lỗi khi tải danh sách đơn hàng: " + err.message);
      setOrders([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [searchParams, pagination.current, pagination.pageSize]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleTableChange = (newPagination, filters, sorter) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    });
    if (sorter.field && sorter.order) {
      setSearchParams(prev => ({ ...prev, sort: `${sorter.field},${sorter.order === "ascend" ? "ASC" : "DESC"}` }));
    } else {
      setSearchParams(prev => { const p = { ...prev }; delete p.sort; return p; });
    }
  };

  const handleSearch = (values) => {
    const { dateRange, minTotalAmount, maxTotalAmount, provinceCode, wardCode, search, emails, status, paymentStatus, paymentMethod, ...rest } = values;
    const selectedProvince = provinces.find(p => p.code === provinceCode);
    const selectedWard = wards.find(w => w.code === wardCode);

    if (provinceCode && !selectedProvince) { message.error("Tỉnh không hợp lệ"); return; }
    if (wardCode && !selectedWard) { message.error("Xã/phường không hợp lệ"); return; }

    const newParams = {
      ...rest,
      search: search?.trim(),
      emails,
      status,
      paymentStatus,
      paymentMethod,
      startDate: dateRange?.[0] ? dayjs(dateRange[0]).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      endDate: dateRange?.[1] ? dayjs(dateRange[1]).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      minTotalAmount,
      maxTotalAmount,
      provinceCode: provinceCode ? Number(provinceCode) : undefined,
      wardCode,
    };

    Object.keys(newParams).forEach(key => {
      if (newParams[key] === undefined || newParams[key] === "" || (Array.isArray(newParams[key]) && newParams[key].length === 0)) {
        delete newParams[key];
      }
    });

    setSearchParams(newParams);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleResetSearch = () => {
    formSearch.resetFields();
    setSearchParams({});
    setWards([]);
    setPagination(prev => ({ ...prev, current: 1 }));
    fetchOrders({}, 1, pagination.pageSize);
  };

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

  const fetchPossibleStatuses = useCallback(async (orderId, paymentMethod, currentStatus) => {
    try {
      const res = await adminOrderService.getPossibleStatuses(orderId);
      setPossibleStatuses(res || []);
      const { steps } = getStatusSteps(paymentMethod, currentStatus);
      setStatusSteps(steps);
    } catch (err) {
      setPossibleStatuses([]);
      setStatusSteps([]);
    }
  }, []);

  const showStatusModal = async (order) => {
    setSelectedOrder(order);
    formStatus.setFieldsValue({ status: order.status });
    setStatusError("");
    await fetchPossibleStatuses(order.orderId, order.paymentMethod, order.status);
    setIsStatusModalVisible(true);
  };

  // const showTrackingModal = (order) => {
  //   setSelectedOrder(order);
  //   formTracking.setFieldsValue({ trackingNumber: order.trackingNumber || "" });
  //   setTrackingError("");
  //   setIsTrackingModalVisible(true);
  // };

  // FIX CHÍNH: Không gửi request nếu chọn lại trạng thái hiện tại + ẨN option "Đã giao hàng" khi COD chưa thu tiền
  const handleUpdateStatus = async (values) => {
    if (values.status === selectedOrder?.status) {
      message.info(`Trạng thái đã là: ${getVietnameseStatus(values.status)}`);
      setIsStatusModalVisible(false);
      return;
    }

    try {
      await adminOrderService.updateOrderStatus(selectedOrder.orderId, values.status);
      message.success("Cập nhật trạng thái thành công!");
      setIsStatusModalVisible(false);
      setStatusError("");
      fetchOrders();
    } catch (err) {
      const backendMsg = err.response?.data?.message || err.message || "Cập nhật thất bại";
      setStatusError(mapStatusError(backendMsg));
    }
  };

  // const handleUpdateTracking = async (values) => {
  //   try {
  //     await adminOrderService.addTrackingNumber(selectedOrder.orderId, values.trackingNumber);
  //     message.success("Cập nhật số tracking thành công.");
  //     setIsTrackingModalVisible(false);
  //     setTrackingError("");
  //     fetchOrders();
  //   } catch (err) {
  //     setTrackingError(err.response?.data?.message || err.message || "Cập nhật thất bại");
  //   }
  // };

  const handleConfirmProcessing = async () => {
    try {
      await adminOrderService.confirmProcessing(selectedOrder.orderId);
      message.success("Xác nhận xử lý đơn COD thành công.");
      setProcessingError("");
      setIsDetailModalVisible(false);
      fetchOrders();
    } catch (err) {
      setProcessingError(err.response?.data?.message || err.message || "Lỗi xác nhận");
    }
  };

  const handleConfirmCodPayment = async () => {
    try {
      await adminOrderService.confirmCodPayment(selectedOrder.orderId);
      message.success("Xác nhận thanh toán COD thành công.");
      setCodPaymentError("");
      setIsDetailModalVisible(false);
      fetchOrders();
    } catch (err) {
      setCodPaymentError(err.response?.data?.message || err.message || "Lỗi xác nhận");
    }
  };

  const shouldShowConfirmProcessing = () => selectedOrder?.paymentMethod === "COD" && selectedOrder?.status === "PENDING";
  const shouldShowConfirmCodPayment = () => selectedOrder?.paymentMethod === "COD" && selectedOrder?.status === "DELIVERED" && selectedOrder?.paymentStatus === "PENDING";
  const isCodDeliveredPending = () => selectedOrder?.paymentMethod === "COD" && selectedOrder?.status === "DELIVERED" && selectedOrder?.paymentStatus === "PENDING";

  const formatDate = (date) => date ? dayjs(date).format("DD/MM/YYYY HH:mm") : "—";
  const formatCurrency = (amount) => amount ? `${amount.toLocaleString("vi-VN")} đ` : "0 đ";

  const currentStep = statusSteps.length > 0 ? statusSteps.findIndex(step => {
    const statusKey = Object.keys(orderStatusMap).find(key => orderStatusMap[key] === step.title);
    return statusKey === selectedOrder?.status;
  }) : 0;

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
      render: (method) => <Tag color="blue">{getVietnamesePaymentMethod(method)}</Tag>,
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
    // {
    //   title: "Tracking",
    //   dataIndex: "trackingNumber",
    //   sorter: true,
    //   width: 100,
    //   render: (text) => <Text type={text ? "success" : "secondary"}>{text || "Chưa có"}</Text>,
    // },
    {
      title: "Địa chỉ",
      dataIndex: "deliveryAddress",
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
            <Button type="link" icon={<EyeOutlined />} onClick={() => showDetailModal(record)} size="small" />
          </Tooltip>
          <Tooltip title="Cập nhật trạng thái">
            <Button type="link" icon={<EditOutlined />} onClick={() => showStatusModal(record)} size="small" />
          </Tooltip>
          {/* <Tooltip title="Cập nhật tracking">
            <Button type="link" icon={<EditOutlined />} onClick={() => showTrackingModal(record)} size="small" />
          </Tooltip> */}
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: "#f0f2f5", minHeight: "100vh" }}>
      <Row gutter={24}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <Title level={3} style={{ margin: 0, color: "#1890ff" }}>
                  Quản lý đơn hàng
                </Title>
                <Badge count={totalElements} style={{ backgroundColor: "#52c41a" }} />
              </Space>
            }
            extra={
              <Space>
                <Button icon={<ReloadOutlined />} onClick={() => fetchOrders()} loading={loading} size="small">
                  Làm mới
                </Button>
                <Button icon={<ClearOutlined />} onClick={handleResetSearch} size="small">
                  Xóa bộ lọc
                </Button>
                <ExportExcelButton 
                  provinces={provinces}
                  currentFilters={searchParams}
                />
              </Space>
              
            }
            bordered={false}
            style={{ borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
          >
            <Collapse ghost defaultActiveKey={["basic"]}>
              <Panel
                header={
                  <Space>
                    <SearchOutlined />
                    <Text strong>Tìm kiếm</Text>
                    <Button type="link" size="small" icon={<FilterOutlined />} />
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
                        <Select mode="multiple" placeholder="Chọn email(s)" loading={loadingEmails} options={emails} allowClear filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="status" label="Trạng thái đơn hàng">
                        <Select mode="multiple" placeholder="Chọn trạng thái" allowClear>
                          {Object.keys(orderStatusMap).map((status) => (
                            <Option key={status} value={status}>{orderStatusMap[status]}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="paymentStatus" label="Trạng thái thanh toán">
                        <Select mode="multiple" placeholder="Chọn trạng thái TT" allowClear>
                          {Object.keys(paymentStatusMap).map((status) => (
                            <Option key={status} value={status}>{paymentStatusMap[status]}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="paymentMethod" label="Phương thức TT">
                        <Select mode="multiple" placeholder="Chọn phương thức" allowClear>
                          {Object.keys(paymentMethodMap).map((method) => (
                            <Option key={method} value={method}>{paymentMethodMap[method]}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="dateRange" label="Khoảng ngày tạo">
                        <RangePicker format="DD/MM/YYYY" style={{ width: "100%" }} placeholder={["Từ ngày", "Đến ngày"]} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="minTotalAmount" label="Tiền tối thiểu">
                        <InputNumber min={0} style={{ width: "100%" }} placeholder="0 đ" formatter={(value) => `${value?.toLocaleString("vi-VN") || 0} đ`} parser={(value) => value?.replace(/đ|\s/g, "") || 0} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={4}>
                      <Form.Item name="maxTotalAmount" label="Tiền tối đa">
                        <InputNumber min={0} style={{ width: "100%" }} placeholder="∞ đ" formatter={(value) => `${value?.toLocaleString("vi-VN") || 0} đ`} parser={(value) => value?.replace(/đ|\s/g, "") || 0} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="provinceCode" label="Tỉnh/Thành">
                        <Select placeholder="Chọn tỉnh" onChange={handleProvinceChange} showSearch loading={loadingProvinces} allowClear>
                          {provinces.map((province) => (
                            <Option key={province.code} value={province.code}>{province.name}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="wardCode" label="Phường/Xã">
                        <Select placeholder="Chọn phường/xã" onChange={handleWardChange} showSearch disabled={!wards.length} allowClear>
                          {wards.map((ward) => (
                            <Option key={ward.code} value={ward.code}>{ward.name}</Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                    <Col span={24}>
                      <Form.Item>
                        <Space>
                          <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>Tìm kiếm</Button>
                          <Button htmlType="button" onClick={handleResetSearch} icon={<ClearOutlined />}>Xóa</Button>
                        </Space>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Panel>
            </Collapse>

            <Divider />
            <Spin spinning={loading}>
              <Table
                dataSource={orders}
                columns={columns}
                rowKey="orderId"
                size="small"
                pagination={{ ...pagination, showSizeChanger: true, showQuickJumper: true, showTotal: (total, range) => `${range[0]}-${range[1]} trên ${total} đơn hàng` }}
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

      {/* Detail Modal - giữ nguyên như cũ */}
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
              <Col span={12}>
                <Card title="Tóm tắt đơn hàng" size="small" bordered={false}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div><Text strong>Mã đơn:</Text> <Text>{selectedOrder.orderId}</Text></div>
                    <div><Text strong>Ngày tạo:</Text> <Text>{formatDate(selectedOrder.orderDate)}</Text></div>
                    <div><Text strong>Trạng thái:</Text> <Tag color={getStatusColor(selectedOrder.status)}>{getVietnameseStatus(selectedOrder.status)}</Tag></div>
                    <div><Text strong>Phương thức TT:</Text> <Text>{getVietnamesePaymentMethod(selectedOrder.paymentMethod)}</Text></div>
                    <div><Text strong>Trạng thái TT:</Text> <Tag color={getStatusColor(selectedOrder.paymentStatus, "payment")}>{getVietnameseStatus(selectedOrder.paymentStatus, "payment")}</Tag></div>
                    {/* <div><Text strong>Tracking:</Text> <Text type={selectedOrder.trackingNumber ? "success" : "secondary"}>{selectedOrder.trackingNumber || "Chưa có"}</Text></div> */}
                    <div><Text strong>Ghi chú:</Text> <Text type="secondary">{selectedOrder.notes || "Không có"}</Text></div>
                  </Space>
                </Card>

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

              <Col span={12}>
                <Card title="Thông tin khách hàng" size="small" bordered={false}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div><Text strong>Tên người nhận:</Text> <Text>{selectedOrder.recipientName || "—"}</Text></div>
                    <div><Text strong>SĐT:</Text> <Text>{selectedOrder.phone || "—"}</Text></div>
                    <div><Text strong>Email:</Text> <Text type="secondary">{selectedOrder.user?.email || "—"}</Text></div>
                  </Space>
                </Card>

                <Card title="Địa chỉ giao hàng" size="small" bordered={false} style={{ marginTop: 16 }}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div><Text strong>Địa chỉ đầy đủ:</Text> <Tooltip title={selectedOrder.fullAddress}><Text ellipsis>{selectedOrder.fullAddress || "—"}</Text></Tooltip></div>
                  </Space>
                </Card>
              </Col>
            </Row>

            <Col span={24} style={{ marginTop: 24 }}>
              <Card title="Danh sách sản phẩm" size="small" bordered={false}>
                {selectedOrder.items?.length > 0 ? (
                  <Row gutter={16}>
                    {selectedOrder.items.map((item) => (
                      <Col xs={24} sm={12} md={8} key={item.orderItemId}>
                        <Card cover={<Image src={item.productImageUrl || "https://via.placeholder.com/200x150"} alt={item.productName} style={{ height: 150, objectFit: "cover" }} />} size="small">
                          <Card.Meta
                            title={<Text strong>{item.productName}</Text>}
                            description={
                              <Space direction="vertical" size={0} style={{ display: "flex", fontSize: "12px" }}>
                                <Text type="secondary">Số lượng: {item.quantity}</Text>
                                <Text type="secondary">Giá: {formatCurrency(item.price)}</Text>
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

            {shouldShowConfirmProcessing() && (
              <Row gutter={24} style={{ marginTop: 24 }}>
                <Col span={24}>
                  <Card title="Hành động nhanh (COD)" size="small" bordered={false}>
                    <Space>
                      <Button type="primary" icon={<CheckCircleOutlined />} onClick={handleConfirmProcessing}>
                        Xác nhận xử lý đơn COD
                      </Button>
                    </Space>
                    {processingError && <Alert message="Lỗi" description={processingError} type="error" showIcon style={{ marginTop: 12 }} />}
                  </Card>
                </Col>
              </Row>
            )}
            {shouldShowConfirmCodPayment() && (
              <Row gutter={24} style={{ marginTop: 24 }}>
                <Col span={24}>
                  <Card title="Hành động nhanh (COD)" size="small" bordered={false}>
                    <Space>
                      <Button type="primary" icon={<CheckCircleOutlined />} onClick={handleConfirmCodPayment}>
                        Xác nhận thanh toán COD
                      </Button>
                    </Space>
                    {codPaymentError && <Alert message="Lỗi" description={codPaymentError} type="error" showIcon style={{ marginTop: 12 }} />}
                  </Card>
                </Col>
              </Row>
            )}
          </>
        )}
      </Modal>

      {/* Status Modal - ĐÃ FIX HOÀN CHỈNH */}
      <Modal
        title={
          <Space>
            <Title level={5}>Cập nhật trạng thái #{selectedOrder?.orderId}</Title>
            <Tag color={getStatusColor(selectedOrder?.status)}>{getVietnameseStatus(selectedOrder?.status)}</Tag>
            <Tag color="blue">{getVietnamesePaymentMethod(selectedOrder?.paymentMethod)}</Tag>
          </Space>
        }
        open={isStatusModalVisible}
        onCancel={() => setIsStatusModalVisible(false)}
        onOk={() => formStatus.submit()}
        okText="Cập nhật"
        cancelText="Hủy"
        width={800}
      >
        {selectedOrder && (
          <Alert
            message={<Text strong>Hiện tại: {getVietnameseStatus(selectedOrder.status)}</Text>}
            type="info"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {isCodDeliveredPending() && (
          <Alert
            message="Lưu ý quan trọng"
            description="Khi chọn 'Hoàn thành', hệ thống sẽ tự động xác nhận đã thu tiền COD."
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {statusSteps.length > 0 && (
          <div style={{ marginBottom: 24, padding: 16, background: "#fafafa", borderRadius: 8 }}>
            <Steps current={currentStep} items={statusSteps.map((step, i) => ({
              title: step.title,
              icon: i < currentStep ? <CheckOutlined style={{ color: "#52c41a" }} /> : step.icon,
              description: step.description,
              status: i < currentStep ? 'finish' : (i === currentStep ? 'process' : 'wait'),
            }))} size="small" labelPlacement="vertical" />
          </div>
        )}

        <Form form={formStatus} layout="vertical" onFinish={handleUpdateStatus}>
          <Form.Item name="status" label="Chọn trạng thái tiếp theo" rules={[{ required: true }]}>
            <Select placeholder="Chọn trạng thái hợp lệ" size="middle">
              {possibleStatuses
                .filter(status => {
                  // ẨN HOÀN TOÀN option "Đã giao hàng" khi đang DELIVERED + COD + chưa thu tiền
                  const blockRepeatDelivered =
                    selectedOrder?.status === "DELIVERED" &&
                    selectedOrder?.paymentMethod === "COD" &&
                    selectedOrder?.paymentStatus === "PENDING" &&
                    status === "DELIVERED";
                  return !blockRepeatDelivered;
                })
                .map(status => (
                  <Option
                    key={status}
                    value={status}
                    disabled={status === selectedOrder?.status}
                  >
                    <Space>
                      {React.cloneElement(statusIconMap[status], { style: { color: getStatusColor(status) } })}
                      {orderStatusMap[status]}
                      {status === selectedOrder?.status && <Tag color="processing">Hiện tại</Tag>}
                    </Space>
                  </Option>
                ))}
            </Select>
          </Form.Item>

          {statusError && <Alert message="Lỗi cập nhật" description={statusError} type="error" showIcon />}
        </Form>
      </Modal>

      {/* Tracking Modal */}
      {/* <Modal
        title={<Title level={5}>Cập nhật tracking #{selectedOrder?.orderId}</Title>}
        open={isTrackingModalVisible}
        onCancel={() => setIsTrackingModalVisible(false)}
        onOk={() => formTracking.submit()}
        okText="Cập nhật"
        cancelText="Hủy"
      >
        <Form form={formTracking} layout="vertical" onFinish={handleUpdateTracking}>
          <Form.Item name="trackingNumber" label="Số tracking" rules={[{ required: true }]}>
            <Input placeholder="Nhập số tracking (VD: GHN123456)" />
          </Form.Item>
          {trackingError && <Alert message="Lỗi cập nhật" description={trackingError} type="error" showIcon />}
        </Form>
      </Modal> */}
    </div>
  );
};

export default AdminOrderListPage;