import React, { useEffect, useState } from "react";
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
} from "antd";
import { EyeOutlined, EditOutlined, SearchOutlined } from "@ant-design/icons";
import adminOrderService from "../../api/admin/adminOrderService";
import locationService from "../../api/locationService";
import dayjs from "dayjs";

const { Option } = Select;
const { RangePicker } = DatePicker;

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

  // Tải danh sách tỉnh
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const res = await locationService.getAllProvinces();
        console.log("Danh sách tỉnh:", JSON.stringify(res.data, null, 2));
        setProvinces(res.data || []);
      } catch (err) {
        message.error("Không thể tải danh sách tỉnh/thành: " + err.message);
      }
    };
    fetchProvinces();
  }, []);

  // Xử lý khi chọn tỉnh
  const handleProvinceChange = async (provinceCode) => {
    formSearch.setFieldsValue({ districtCode: undefined, wardCode: undefined });
    setDistricts([]);
    setWards([]);
    if (provinceCode) {
      try {
        const res = await locationService.getDistrictsByProvince(provinceCode);
        console.log("Danh sách quận/huyện:", JSON.stringify(res.data, null, 2));
        setDistricts(res.data || []);
      } catch (err) {
        message.error("Không thể tải danh sách quận/huyện: " + err.message);
      }
    }
  };

  // Xử lý khi chọn huyện
  const handleDistrictChange = async (districtCode) => {
    formSearch.setFieldsValue({ wardCode: undefined });
    setWards([]);
    if (districtCode) {
      try {
        const res = await locationService.getWardsByDistrict(districtCode);
        console.log("Danh sách phường/xã:", JSON.stringify(res.data, null, 2));
        setWards(res.data || []);
        if (!res.data?.length) {
          message.warning("Không tìm thấy phường/xã nào cho quận/huyện này");
        }
      } catch (err) {
        message.error("Không thể tải danh sách phường/xã: " + err.message);
      }
    }
  };

  // Xử lý khi chọn xã
  const handleWardChange = (wardCode) => {
    const selectedWard = wards.find((w) => w.code === wardCode);
    console.log("Phường/xã đã chọn:", selectedWard, "wardCode:", wardCode);

    if (wardCode && !selectedWard) {
      message.error("Phường/xã không hợp lệ, vui lòng chọn lại");
      formSearch.setFieldsValue({ wardCode: undefined });
    }
    // Bỏ xác thực wardCode qua API vì đã có danh sách wards từ getWardsByDistrict
  };

  // Tìm kiếm đơn hàng
  const fetchOrders = async () => {
    try {
      const params = {
        page: pagination.current - 1,
        size: pagination.pageSize,
        ...searchParams,
      };
      console.log("Tìm kiếm đơn hàng với tham số:", params);
      const response = await adminOrderService.searchOrders(params);
      console.log("Kết quả đơn hàng:", response);

      if (!response?.data) {
        console.warn("Không tìm thấy dữ liệu đơn hàng");
        setOrders([]);
        setTotalElements(0);
        setPagination((prev) => ({ ...prev, total: 0 }));
        return;
      }

      setOrders(response.data || []);
      setTotalElements(response.totalElements || 0);
      setPagination((prev) => ({
        ...prev,
        total: response.totalElements || 0,
      }));
    } catch (err) {
      console.error("Lỗi khi tải đơn hàng:", err.message);
      message.error("Lỗi khi tải danh sách đơn hàng: " + err.message);
      setOrders([]);
      setTotalElements(0);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [pagination.current, pagination.pageSize, searchParams]);

  const handleTableChange = (newPagination, filters, sorter) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
      total: newPagination.total,
    });

    if (sorter.field && sorter.order) {
      setSearchParams((prev) => ({
        ...prev,
        sort: `${sorter.field},${sorter.order === "ascend" ? "ASC" : "DESC"}`,
      }));
    }
  };

  const handleSearch = (values) => {
    const { dateRange, minTotalAmount, maxTotalAmount, provinceCode, districtCode, wardCode, ...rest } = values;

    // Kiểm tra tính hợp lệ của các mã
    const selectedProvince = provinces.find((p) => p.code === provinceCode);
    const selectedDistrict = districts.find((d) => d.code === districtCode);
    const selectedWard = wards.find((ward) => ward.code === wardCode);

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
      createdAtFrom: dateRange?.[0] ? dayjs(dateRange[0]).toISOString() : undefined,
      createdAtTo: dateRange?.[1] ? dayjs(dateRange[1]).toISOString() : undefined,
      minTotalAmount: minTotalAmount || undefined,
      maxTotalAmount: maxTotalAmount || undefined,
      provinceCode: provinceCode ? Number(provinceCode) : undefined, // Chuyển thành số
      districtCode: districtCode ? Number(districtCode) : undefined, // Chuyển thành số
      wardCode: wardCode || undefined, // Giữ String
    };

    // Loại bỏ các tham số undefined hoặc rỗng
    Object.keys(newParams).forEach((key) => {
      if (newParams[key] === undefined || newParams[key] === "") {
        delete newParams[key];
      }
    });

    console.log("Tham số tìm kiếm mới:", newParams);
    setSearchParams(newParams);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleDateFilter = (dates) => {
    formSearch.setFieldsValue({ dateRange: dates });
    handleSearch({
      ...formSearch.getFieldsValue(),
      dateRange: dates,
    });
  };

  const showDetailModal = async (order) => {
    try {
      const orderDetails = await adminOrderService.getOrderDetails(order.orderId);
      setSelectedOrder(orderDetails);
      setIsDetailModalVisible(true);
    } catch (err) {
      message.error("Lỗi khi tải chi tiết đơn hàng: " + err.message);
    }
  };

  const showStatusModal = (order) => {
    setSelectedOrder(order);
    formStatus.setFieldsValue({ status: order.status });
    setIsStatusModalVisible(true);
  };

  const handleUpdateStatus = async (values) => {
    try {
      await adminOrderService.updateOrderStatus(selectedOrder.orderId, values.status);
      message.success("Cập nhật trạng thái thành công.");
      setIsStatusModalVisible(false);
      fetchOrders();
    } catch (err) {
      message.error("Cập nhật trạng thái thất bại: " + err.message);
    }
  };

  const showTrackingModal = (order) => {
    setSelectedOrder(order);
    formTracking.setFieldsValue({ trackingNumber: order.trackingNumber || "" });
    setIsTrackingModalVisible(true);
  };

  const handleUpdateTracking = async (values) => {
    try {
      await adminOrderService.addTrackingNumber(selectedOrder.orderId, values.trackingNumber);
      message.success("Cập nhật số tracking thành công.");
      setIsTrackingModalVisible(false);
      fetchOrders();
    } catch (err) {
      message.error("Cập nhật số tracking thất bại: " + err.message);
    }
  };

  const getShippingAddress = (order) => {
    return `${order.shippingStreet || ""}, ${order.shippingWard || ""}, ${order.shippingDistrict || ""}, ${order.shippingCity || ""}`;
  };

  const formatDate = (date) => {
    if (!date) return "—";
    return dayjs(date).format("DD/MM/YYYY HH:mm");
  };

  const handleClearCache = () => {
    localStorage.clear();
    message.success("Đã xóa cache trình duyệt");
    window.location.reload();
  };

  const columns = [
    {
      title: "ID",
      dataIndex: "orderId",
      sorter: true,
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: "Người dùng",
      dataIndex: "user",
      render: (user) => (user ? user.name : "—"),
    },
    {
      title: "Email",
      dataIndex: "user",
      render: (user) => (user ? user.email : "—"),
    },
    {
      title: "Tổng tiền",
      dataIndex: "totalAmount",
      sorter: true,
      render: (amount) => `${amount?.toLocaleString() || 0} đ`,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status) => <Tag color={getStatusColor(status)}>{status}</Tag>,
    },
    // {
    //   title: "Số tracking",
    //   dataIndex: "trackingNumber",
    //   render: (text) => text || "—",
    // },
    {
      title: "Tỉnh/Thành phố",
      dataIndex: "shippingCity",
      render: (text) => text || "—",
    },
    {
      title: "Quận/Huyện",
      dataIndex: "shippingDistrict",
      render: (text) => text || "—",
    },
    {
      title: "Phường/Xã",
      dataIndex: "shippingWard",
      render: (text) => text || "—",
    },
    {
      title: "Ngày tạo",
      dataIndex: "orderDate",
      sorter: true,
      render: (date) => formatDate(date),
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => showDetailModal(record)}
            size="small"
          >
            Xem
          </Button>
          <Button
            icon={<EditOutlined />}
            onClick={() => showStatusModal(record)}
            size="small"
            type="primary"
          >
            Trạng thái
          </Button>
          {/* <Button
            icon={<EditOutlined />}
            onClick={() => showTrackingModal(record)}
            size="small"
            type="primary"
          >
            Tracking
          </Button> */}
        </Space>
      ),
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "blue";
      case "PROCESSING":
        return "orange";
      case "SHIPPED":
        return "green";
      case "DELIVERED":
        return "cyan";
      case "CANCELED":
        return "red";
      default:
        return "default";
    }
  };

  return (
    <Card
      title="📦 Quản lý đơn hàng"
      style={{ margin: 24, borderRadius: 8 }}
      extra={<Button onClick={handleClearCache}>Xóa cache</Button>}
    >
      <Form form={formSearch} onFinish={handleSearch} layout="vertical">
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="orderId" label="ID Đơn hàng">
              <Input placeholder="Nhập ID đơn hàng" allowClear />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="userEmail" label="Email người dùng">
              <Input placeholder="Nhập email" allowClear />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="status" label="Trạng thái">
              <Select placeholder="Chọn trạng thái" allowClear>
                {["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELED"].map(
                  (status) => (
                    <Option key={status} value={status}>
                      {status}
                    </Option>
                  )
                )}
              </Select>
            </Form.Item>
          </Col>
          {/* <Col xs={24} sm={12} md={6}>
            <Form.Item name="paymentMethod" label="Phương thức thanh toán">
              <Select placeholder="Chọn phương thức" allowClear>
                {["CASH_ON_DELIVERY", "CREDIT_CARD", "BANK_TRANSFER"].map(
                  (method) => (
                    <Option key={method} value={method}>
                      {method.replace("_", " ")}
                    </Option>
                  )
                )}
              </Select>
            </Form.Item>
          </Col> */}
          {/* <Col xs={24} sm={12} md={6}>
            <Form.Item name="paymentStatus" label="Trạng thái thanh toán">
              <Input placeholder="Nhập trạng thái thanh toán" allowClear />
            </Form.Item>
          </Col> */}
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="dateRange" label="Ngày tạo">
              <RangePicker
                format="DD/MM/YYYY"
                style={{ width: "100%" }}
                placeholder={["Từ ngày", "Đến ngày"]}
                onChange={handleDateFilter}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="minTotalAmount" label="Tổng tiền tối thiểu">
              <InputNumber
                min={0}
                style={{ width: "100%" }}
                placeholder="Nhập số tiền"
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="maxTotalAmount" label="Tổng tiền tối đa">
              <InputNumber
                min={0}
                style={{ width: "100%" }}
                placeholder="Nhập số tiền"
                formatter={(value) =>
                  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                }
                parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Form.Item name="provinceCode" label="Tỉnh/Thành phố">
              <Select
                placeholder="Chọn tỉnh/thành phố"
                onChange={handleProvinceChange}
                showSearch
                optionFilterProp="children"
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
          <Col xs={24} sm={12} md={6}>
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
          <Col xs={24} sm={12} md={6}>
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
          {/* <Col xs={24} sm={12} md={6}>
            <Form.Item name="trackingNumber" label="Số tracking">
              <Input placeholder="Nhập số tracking" allowClear />
            </Form.Item>
          </Col> */}
          <Col xs={24}>
            <Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                icon={<SearchOutlined />}
              >
                Tìm kiếm
              </Button>
              <Button
                style={{ marginLeft: 8 }}
                onClick={() => {
                  formSearch.resetFields();
                  setSearchParams({});
                  setDistricts([]);
                  setWards([]);
                  setPagination((prev) => ({ ...prev, current: 1 }));
                }}
              >
                Xóa bộ lọc
              </Button>
            </Form.Item>
          </Col>
        </Row>
      </Form>

      <Table
        dataSource={orders}
        columns={columns}
        rowKey="orderId"
        size="middle"
        locale={{ emptyText: "Không có dữ liệu" }}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          showSizeChanger: true,
          total: totalElements,
          showTotal: (total, range) => (
            <div>
              {range[0]}-{range[1]} trên {total} đơn hàng
            </div>
          ),
        }}
        onChange={handleTableChange}
        style={{ marginTop: 16 }}
      />

      <Modal
        title={`Chi tiết đơn hàng #${selectedOrder?.orderId}`}
        open={isDetailModalVisible}
        onCancel={() => setIsDetailModalVisible(false)}
        footer={null}
        width={800}
      >
        {selectedOrder && (
          <div>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <p>
                  <strong>Người dùng:</strong>{" "}
                  {selectedOrder.user?.name || "—"}
                </p>
                <p>
                  <strong>Email:</strong> {selectedOrder.user?.email || "—"}
                </p>
                <p>
                  <strong>Tổng tiền:</strong>{" "}
                  {selectedOrder.totalAmount?.toLocaleString() || 0} đ
                </p>
                <p>
                  <strong>Trạng thái:</strong>{" "}
                  <Tag color={getStatusColor(selectedOrder.status)}>
                    {selectedOrder.status}
                  </Tag>
                </p>
                {/* <p>
                  <strong>Số tracking:</strong>{" "}
                  {selectedOrder.trackingNumber || "Chưa có"}
                </p> */}
              </Col>
              <Col xs={24} md={12}>
                <p>
                  <strong>Ngày tạo:</strong>{" "}
                  {formatDate(selectedOrder.orderDate)}
                </p>
                <p>
                  <strong>Địa chỉ giao hàng:</strong>{" "}
                  {getShippingAddress(selectedOrder)}
                </p>
                <p>
                  <strong>Ghi chú:</strong>{" "}
                  {selectedOrder.notes || "Không có"}
                </p>
                <p>
                  <strong>Phương thức thanh toán:</strong>{" "}
                  {selectedOrder.paymentMethod?.replace("_", " ") || "—"}
                </p>
                {/* <p>
                  <strong>Trạng thái thanh toán:</strong>{" "}
                  {selectedOrder.paymentStatus || "—"}
                </p> */}
              </Col>
            </Row>
            <h4 style={{ marginTop: 16 }}>Danh sách sản phẩm:</h4>
            {selectedOrder.items?.length > 0 ? (
              selectedOrder.items.map((item) => (
                <div
                  key={item.orderItemId}
                  style={{
                    marginBottom: 10,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <Image
                    src={
                      item.productImageUrl ||
                      "https://via.placeholder.com/50"
                    }
                    alt={item.productName}
                    width={50}
                    style={{ marginRight: 10 }}
                  />
                  <div>
                    <span>
                      <strong>Tên:</strong> {item.productName}
                    </span>
                    <br />
                    <span>
                      <strong>Số lượng:</strong> {item.quantity}
                    </span>
                    <br />
                    <span>
                      <strong>Giá:</strong>{" "}
                      {item.price?.toLocaleString() || 0} đ
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p>Không có sản phẩm</p>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title={`Cập nhật trạng thái đơn hàng #${selectedOrder?.orderId}`}
        open={isStatusModalVisible}
        onCancel={() => setIsStatusModalVisible(false)}
        onOk={() => formStatus.submit()}
      >
        <Form
          form={formStatus}
          layout="vertical"
          onFinish={handleUpdateStatus}
        >
          <Form.Item
            name="status"
            label="Trạng thái"
            rules={[{ required: true, message: "Vui lòng chọn trạng thái!" }]}
          >
            <Select placeholder="Chọn trạng thái">
              {["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELED"].map(
                (status) => (
                  <Option key={status} value={status}>
                    {status}
                  </Option>
                )
              )}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      {/* <Modal
        title={`Thêm số tracking cho đơn hàng #${selectedOrder?.orderId}`}
        open={isTrackingModalVisible}
        onCancel={() => setIsTrackingModalVisible(false)}
        onOk={() => formTracking.submit()}
      >
        <Form
          form={formTracking}
          layout="vertical"
          onFinish={handleUpdateTracking}
        >
          {/* <Form.Item */}
            {/* name="trackingNumber"
            label="Số tracking"
            rules={[{ required: true, message: "Vui lòng nhập số tracking!" }]}
          >
            <Input placeholder="Nhập số tracking" />
          </Form.Item> */}
        {/* </Form>
      </Modal> */} *

      <style>{`
        .ant-table-thead > tr > th {
          background-color: #fafafa;
          font-weight: 600;
        }
        .ant-table-row:hover {
          background-color: #f5f5f5;
        }
        .ant-card-head-title {
          font-size: 18px;
          font-weight: 500;
        }
        .ant-form-item {
          margin-bottom: 12px;
        }
      `}</style>
    </Card>
  );
};

export default AdminOrderListPage;  