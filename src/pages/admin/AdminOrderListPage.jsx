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
  Alert
} from "antd";
import {
  EyeOutlined,
  EditOutlined,
  SearchOutlined,
  ReloadOutlined,
  ClearOutlined,
  ExportOutlined,
} from "@ant-design/icons";
import adminOrderService from "../../api/admin/adminOrderService";
import dayjs from "dayjs";
import provinceService from "../../api/provinceService";
import ExportExcelButton from "../admin/ExportExcelButton";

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
  const [formSearch] = Form.useForm();
  const [formStatus] = Form.useForm();
  const [provinces, setProvinces] = useState([]);
  const [wards, setWards] = useState([]);
  const [emails, setEmails] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingProvinces, setLoadingProvinces] = useState(false);
  const [loadingEmails, setLoadingEmails] = useState(false);

  const orderStatusMap = {
    PENDING: "Chờ xử lý",
    COMPLETED: "Hoàn thành",
    CANCELED: "Đã hủy",
  };

  const statusColorMap = {
    PENDING: "#faad14",     // vàng
    COMPLETED: "#52c41a",   // xanh lá
    CANCELED: "#ff4d4f",    // đỏ
  };

  const paymentMethodMap = {
    COD: "Thanh toán khi nhận hàng (COD)",
    SEPAY: "Chuyển khoản SEPay",
  };

  // Load tỉnh/thành và email khách hàng
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        setLoadingProvinces(true);
        const res = await provinceService.getAllProvinces();
        setProvinces(res || []);
      } catch (err) {
        message.error("Không thể tải danh sách tỉnh/thành");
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
        message.error("Không thể tải danh sách phường/xã");
      }
    }
  }, [formSearch]);

  // Tải danh sách đơn hàng
  const fetchOrders = useCallback(async (params = searchParams, page = pagination.current, size = pagination.pageSize) => {
    try {
      setLoading(true);
      const response = await adminOrderService.searchOrders(params, page - 1, size);
      setOrders(response.data || []);
      setTotalElements(response.totalElements || 0);
      setPagination(prev => ({ ...prev, total: response.totalElements || 0 }));
    } catch (err) {
      message.error("Lỗi khi tải danh sách đơn hàng");
      setOrders([]);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  }, [searchParams, pagination.current, pagination.pageSize]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
    });
  };

  // Tìm kiếm - FIX DATE RANGE
  const handleSearch = (values) => {
    const { 
      orderId, // 👈 Thêm trường orderId
      dateRange, 
      minTotalAmount, 
      maxTotalAmount, 
      provinceCode, 
      wardCode, 
      search, 
      emails, 
      status, 
      paymentMethod 
    } = values;

    const newParams = {
      orderId: orderId ? Number(orderId) : undefined, // 👈 Thêm vào params
      search: search?.trim(),
      emails,
      status,
      paymentMethod,
      minTotalAmount,
      maxTotalAmount,
      provinceCode: provinceCode ? Number(provinceCode) : undefined,
      wardCode,
      // FIX: Sử dụng format giống code thứ 2
      startDate: dateRange?.[0] ? dayjs(dateRange[0]).format("YYYY-MM-DDTHH:mm:ss") : undefined,
      endDate: dateRange?.[1] ? dayjs(dateRange[1]).format("YYYY-MM-DDTHH:mm:ss") : undefined,
    };

    // Xóa các key rỗng
    Object.keys(newParams).forEach(key => {
      if (newParams[key] === undefined || newParams[key] === "" || (Array.isArray(newParams[key]) && newParams[key].length === 0)) {
        delete newParams[key];
      }
    });

    console.log("Search params:", newParams); // Debug log
    setSearchParams(newParams);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  const handleResetSearch = () => {
    formSearch.resetFields();
    setSearchParams({});
    setWards([]);
    setPagination(prev => ({ ...prev, current: 1 }));
  };

  // Xem chi tiết đơn
  const showDetailModal = async (record) => {
    try {
      const orderDetails = await adminOrderService.getOrderDetails(record.orderId);
      setSelectedOrder(orderDetails);
      setIsDetailModalVisible(true);
    } catch (err) {
      message.error("Lỗi khi tải chi tiết đơn hàng");
    }
  };

  // Cập nhật trạng thái
  const showStatusModal = (record) => {
    setSelectedOrder(record);
    formStatus.setFieldsValue({ status: record.status });
    setIsStatusModalVisible(true);
  };

  const handleUpdateStatus = async (values) => {
    if (values.status === selectedOrder?.status) {
      message.info("Trạng thái không thay đổi");
      setIsStatusModalVisible(false);
      return;
    }

    try {
      await adminOrderService.updateOrderStatus(selectedOrder.orderId, values.status);
      message.success("Cập nhật trạng thái thành công!");
      setIsStatusModalVisible(false);
      fetchOrders();
    } catch (err) {
      message.error(err.response?.data?.message || "Cập nhật trạng thái thất bại");
    }
  };

  const formatDate = (date) => (date ? dayjs(date).format("DD/MM/YYYY HH:mm") : "—");
  const formatCurrency = (amount) => (amount ? `${Number(amount).toLocaleString("vi-VN")} đ` : "0 đ");

  const columns = [
    {
      title: "Mã đơn",
      dataIndex: "orderId",
      width: 100,
      fixed: "left",
      render: (text) => <Text strong>{text}</Text>,
    },
    {
      title: "Khách hàng",
      dataIndex: "recipientName",
      width: 150,
    },
    {
      title: "Email",
      dataIndex: ["user", "email"],
      width: 200,
    },
    {
      title: "Phương thức TT",
      dataIndex: "paymentMethod",
      width: 180,
      render: (method) => <Tag color="blue">{paymentMethodMap[method] || method}</Tag>,
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      width: 130,
      align: "right",
      render: formatCurrency,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      width: 130,
      render: (status) => (
        <Tag color={statusColorMap[status]}>
          {orderStatusMap[status] || status}
        </Tag>
      ),
    },
    {
      title: "Địa chỉ giao",
      dataIndex: "deliveryAddress",
      width: 250,
      ellipsis: true,
      render: (text) => (
        <Tooltip title={text}>
          <Text ellipsis>{text || "—"}</Text>
        </Tooltip>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "orderDate",
      width: 150,
      render: formatDate,
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 100,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button type="link" icon={<EyeOutlined />} onClick={() => showDetailModal(record)} />
          </Tooltip>
          <Tooltip title="Cập nhật trạng thái">
            <Button type="link" icon={<EditOutlined />} onClick={() => showStatusModal(record)} />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, background: "#f0f2f5", minHeight: "100vh" }}>
      <Card
        title={
          <Space>
            <Title level={3} style={{ margin: 0 }}>
              Quản lý đơn hàng
            </Title>
            <Badge count={totalElements} style={{ backgroundColor: "#52c41a" }} />
          </Space>
        }
        extra={
          <Space>
            <Button icon={<ReloadOutlined />} onClick={() => fetchOrders()} loading={loading}>
              Làm mới
            </Button>
            <Button icon={<ClearOutlined />} onClick={handleResetSearch}>
              Xóa bộ lọc
            </Button>
            <ExportExcelButton 
              provinces={provinces} 
              currentFilters={searchParams} 
              orderId={searchParams.orderId} // 👈 Truyền orderId vào ExportExcelButton
            />
          </Space>
        }
        style={{ borderRadius: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
      >
        {/* Bộ lọc tìm kiếm */}
        <Collapse ghost defaultActiveKey={["1"]}>
          <Panel
            header={
              <Space>
                <SearchOutlined />
                <Text strong>Tìm kiếm nâng cao</Text>
              </Space>
            }
            key="1"
          >
            <Form form={formSearch} onFinish={handleSearch} layout="vertical">
              <Row gutter={16}>
                {/* 👈 THÊM TRƯỜNG TÌM KIẾM THEO ID ĐƠN HÀNG */}
                <Col xs={24} sm={12} lg={6}>
                  <Form.Item name="orderId" label="ID đơn hàng">
                    <InputNumber 
                      min={1}
                      placeholder="Nhập ID đơn hàng"
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </Col>
                
                <Col xs={24} sm={12} lg={6}>
                  <Form.Item name="search" label="Tên khách, SĐT, địa chỉ">
                    <Input placeholder="Nhập từ khóa..." allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Form.Item name="emails" label="Email khách hàng">
                    <Select mode="multiple" placeholder="Chọn email..." options={emails} loading={loadingEmails} allowClear />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} lg={4}>
                  <Form.Item name="status" label="Trạng thái đơn">
                    <Select mode="multiple" placeholder="Tất cả" allowClear>
                      {Object.keys(orderStatusMap).map((key) => (
                        <Option key={key} value={key}>
                          {orderStatusMap[key]}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} lg={4}>
                  <Form.Item name="paymentMethod" label="Phương thức TT">
                    <Select mode="multiple" placeholder="Tất cả" allowClear>
                      {Object.keys(paymentMethodMap).map((key) => (
                        <Option key={key} value={key}>
                          {paymentMethodMap[key]}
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
                  <Form.Item name="minTotalAmount" label="Tổng tiền từ">
                    <InputNumber min={0} style={{ width: "100%" }} formatter={(value) => value && `${value.toLocaleString()} đ`} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} lg={4}>
                  <Form.Item name="maxTotalAmount" label="Tổng tiền đến">
                    <InputNumber min={0} style={{ width: "100%" }} formatter={(value) => value && `${value.toLocaleString()} đ`} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Form.Item name="provinceCode" label="Tỉnh/Thành phố">
                    <Select
                      showSearch
                      loading={loadingProvinces}
                      onChange={handleProvinceChange}
                      allowClear
                      placeholder="Chọn tỉnh"
                    >
                      {provinces.map((p) => (
                        <Option key={p.code} value={p.code}>
                          {p.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Form.Item name="wardCode" label="Phường/Xã">
                    <Select showSearch disabled={!wards.length} allowClear placeholder="Chọn xã/phường">
                      {wards.map((w) => (
                        <Option key={w.code} value={w.code}>
                          {w.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={24}>
                  <Space>
                    <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                      Tìm kiếm
                    </Button>
                    <Button onClick={handleResetSearch} icon={<ClearOutlined />}>
                      Xóa bộ lọc
                    </Button>
                  </Space>
                </Col>
              </Row>
            </Form>
          </Panel>
        </Collapse>

        <Divider />

        <Spin spinning={loading}>
          <Table
            columns={columns}
            dataSource={orders}
            rowKey="orderId"
            pagination={{
              ...pagination,
              showSizeChanger: true,
              showQuickJumper: true,
              showTotal: (total) => `Tổng cộng ${total} đơn hàng`,
            }}
            onChange={handleTableChange}
            scroll={{ x: 1400 }}
            bordered
          />
        </Spin>
      </Card>

      {/* Modal chi tiết đơn hàng */}
      <Modal
        title={<Title level={4}>Chi tiết đơn hàng #{selectedOrder?.orderId}</Title>}
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={null}
        width={1100}
      >
        {selectedOrder && (
          <>
            <Row gutter={32}>
              <Col span={12}>
                <Card title="Thông tin chung" bordered={false}>
                  <Space direction="vertical" size="middle" style={{ display: "flex" }}>
                    <div><Text strong>Trạng thái:</Text> <Tag color={statusColorMap[selectedOrder.status]}>{orderStatusMap[selectedOrder.status]}</Tag></div>
                    <div><Text strong>Phương thức thanh toán:</Text> <Text>{paymentMethodMap[selectedOrder.paymentMethod]}</Text></div>
                    <div><Text strong>Ngày tạo đơn:</Text> <Text>{formatDate(selectedOrder.orderDate)}</Text></div>
                    <div><Text strong>Ghi chú:</Text> <Text type="secondary">{selectedOrder.notes || "Không có"}</Text></div>
                  </Space>
                </Card>

                <Card title="Tài chính" bordered={false} style={{ marginTop: 16 }}>
                  <Space direction="vertical" size="small" style={{ display: "flex" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <Text>Tạm tính:</Text>
                      <Text>{formatCurrency(selectedOrder.originalTotalAmount || selectedOrder.totalAmount)}</Text>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <Text>Phí vận chuyển:</Text>
                      <Text>{formatCurrency(selectedOrder.shippingFee)}</Text>
                    </div>
                    {selectedOrder.discountAmount > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#52c41a" }}>
                        <Text>Giảm giá {selectedOrder.couponCode && `(${selectedOrder.couponCode})`}:</Text>
                        <Text strong>-{formatCurrency(selectedOrder.discountAmount)}</Text>
                      </div>
                    )}
                    <Divider style={{ margin: "8px 0" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18 }}>
                      <Text strong>Tổng thanh toán:</Text>
                      <Text strong style={{ color: "#1890ff" }}>{formatCurrency(selectedOrder.totalAmount)}</Text>
                    </div>
                  </Space>
                </Card>
              </Col>

              <Col span={12}>
                <Card title="Thông tin giao hàng" bordered={false}>
                  <Space direction="vertical" size="middle" style={{ display: "flex" }}>
                    <div><Text strong>Người nhận:</Text> <Text>{selectedOrder.recipientName}</Text></div>
                    <div><Text strong>Số điện thoại:</Text> <Text>{selectedOrder.phone}</Text></div>
                    <div><Text strong>Email:</Text> <Text type="secondary">{selectedOrder.user?.email || "—"}</Text></div>
                    <div><Text strong>Địa chỉ:</Text> <Text>{selectedOrder.deliveryAddress}</Text></div>
                  </Space>
                </Card>
              </Col>
            </Row>

            <Divider orientation="left">Danh sách sản phẩm</Divider>
            <Row gutter={[16, 16]}>
              {selectedOrder.items?.length > 0 ? (
                selectedOrder.items.map((item) => (
                  <Col xs={24} sm={12} md={8} key={item.orderItemId}>
                    <Card
                      hoverable
                      cover={
                        <Image
                          alt={item.productName}
                          src={item.productImageUrl || "/images/default-product.jpg"}
                          height={160}
                          style={{ objectFit: "contain" }}
                          fallback="/images/default-product.jpg"
                        />
                      }
                    >
                      <Card.Meta
                        title={<Text strong>{item.productName}</Text>}
                        description={
                          <Space direction="vertical" size={4}>
                            <Text type="secondary">Size: {item.size || "—"}</Text>
                            <Text>Số lượng: <Text strong>{item.quantity}</Text></Text>
                            <Text>Đơn giá: {formatCurrency(item.price)}</Text>
                            <Text strong>Thành tiền: {formatCurrency(item.price * item.quantity)}</Text>
                          </Space>
                        }
                      />
                    </Card>
                  </Col>
                ))
              ) : (
                <Col span={24}>
                  <Text type="secondary">Không có sản phẩm trong đơn hàng</Text>
                </Col>
              )}
            </Row>
          </>
        )}
      </Modal>

      {/* Modal cập nhật trạng thái */}
      <Modal
        title={<Title level={4}>Cập nhật trạng thái đơn hàng #{selectedOrder?.orderId}</Title>}
        open={isStatusModalVisible}
        onCancel={() => setIsStatusModalVisible(false)}
        onOk={() => formStatus.submit()}
        okText="Cập nhật"
        cancelText="Hủy"
      >
        <Alert
          message={`Trạng thái hiện tại: ${orderStatusMap[selectedOrder?.status] || selectedOrder?.status}`}
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />

        <Form form={formStatus} onFinish={handleUpdateStatus}>
          <Form.Item
            name="status"
            label="Chọn trạng thái mới"
            rules={[{ required: true, message: "Vui lòng chọn trạng thái!" }]}
          >
            <Select placeholder="Chọn trạng thái...">
              {["COMPLETED", "CANCELED"].map((status) => (
                <Option
                  key={status}
                  value={status}
                  disabled={status === selectedOrder?.status}
                >
                  <Space>
                    <Tag color={statusColorMap[status]}>{orderStatusMap[status]}</Tag>
                  </Space>
                </Option>
              ))}
            </Select>
          </Form.Item>

          {selectedOrder?.status === "PENDING" && (
            <Alert
              message="Lưu ý"
              description="Khi chọn 'Hoàn thành', hệ thống sẽ tự động trừ tồn kho và xác nhận thanh toán (nếu cần)."
              type="warning"
              showIcon
            />
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default AdminOrderListPage;