import React, { useEffect, useState } from "react";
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
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const { Title } = Typography;

const AdminCouponListPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form] = Form.useForm();

  // ✅ Gọi API lấy danh sách
  const fetchCoupons = async (page = 1, size = 10) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/coupons?page=${page - 1}&size=${size}`);
      // 👈 Fix: setCoupons(res.data.data || []) thay vì res.content (vì ApiResponse.data là PageResponse, data là array)
      setCoupons(res.data.data || []);
      // 👈 Fix: total từ res.data.totalElements
      setPagination({ current: page, pageSize: size, total: res.data.totalElements || 0 });
      console.log('Fetched coupons:', res.data.data); // 👈 Debug: Log để check data
    } catch (error) {
      message.error("Không thể tải danh sách mã giảm giá");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  // ✅ Submit form tạo / sửa
  const handleSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        startDate: values.startDate.format("YYYY-MM-DDTHH:mm:ss"),
        endDate: values.endDate.format("YYYY-MM-DDTHH:mm:ss"),
      };

      if (editingCoupon) {
        await api.put(`/api/coupons/${editingCoupon.id}`, payload);
        message.success("Cập nhật mã giảm giá thành công");
      } else {
        await api.post("/api/coupons", payload);
        message.success("Tạo mã giảm giá thành công");
      }

      setModalVisible(false);
      form.resetFields();
      setEditingCoupon(null);
      // 👈 Fix: Reset về page 1 sau khi tạo/sửa để chắc chắn thấy data mới
      setPagination(prev => ({ ...prev, current: 1 }));
      fetchCoupons(1, pagination.pageSize);
    } catch (error) {
      message.error(error.message || "Lưu thất bại");
    }
  };

  // ✅ Xoá coupon
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/coupons/${id}`);
      message.success("Xoá mã giảm giá thành công");
      // 👈 Fix: Reset về page 1 sau khi xóa để tránh lỗi nếu page hiện tại trống
      setPagination(prev => ({ ...prev, current: 1 }));
      fetchCoupons(1, pagination.pageSize);
    } catch (error) {
      message.error(error.message || "Xoá thất bại");
    }
  };

  const columns = [
    { title: "Mã", dataIndex: "code", key: "code" },
    { title: "Mô tả", dataIndex: "description", key: "description" },
    {
      title: "Loại",
      dataIndex: "type",
      key: "type",
      render: (type) => (type === "FIXED" ? "Giảm tiền" : "Giảm %"),
    },
    {
      title: "Giảm giá",
      key: "discount",
      render: (_, record) =>
        record.type === "FIXED"
          ? `${record.discountAmount}₫`
          : `${record.discountPercentage}%`,
    },
    {
      title: "Giá trị tối thiểu",
      dataIndex: "minOrderValue",
      render: (v) => `${v?.toLocaleString()}₫`,
    },
    {
      title: "Bắt đầu",
      dataIndex: "startDate",
      render: (d) => dayjs(d).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Kết thúc",
      dataIndex: "endDate",
      render: (d) => dayjs(d).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Hành động",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setEditingCoupon(record);
              setModalVisible(true);
              form.setFieldsValue({
                ...record,
                startDate: dayjs(record.startDate),
                endDate: dayjs(record.endDate),
              });
            }}
          />
          <Popconfirm
            title="Xác nhận xoá?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16 }}>
        <Title level={3}>🎟️ Quản lý mã giảm giá</Title>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingCoupon(null);
            form.resetFields();
            setModalVisible(true);
          }}
        >
          Thêm mã
        </Button>
        {/* 👈 Fix: Reload dùng current page thay vì default page=1 */}
        <Button icon={<ReloadOutlined />} onClick={() => fetchCoupons(pagination.current, pagination.pageSize)}>
          Làm mới
        </Button>
      </Space>

      <Table
        columns={columns}
        dataSource={coupons}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onChange: (page, pageSize) => fetchCoupons(page, pageSize),
        }}
      />

      {/* Modal Thêm / Sửa */}
      <Modal
        title={editingCoupon ? "Chỉnh sửa mã giảm giá" : "Thêm mã giảm giá"}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingCoupon(null);
        }}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Huỷ"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="code"
            label="Mã giảm giá"
            rules={[{ required: true, message: "Nhập mã giảm giá" }]}
          >
            <Input placeholder="VD: SALE50" />
          </Form.Item>

          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={2} />
          </Form.Item>

          <Form.Item
            name="type"
            label="Loại giảm giá"
            rules={[{ required: true, message: "Chọn loại giảm giá" }]}
          >
            <Select>
              <Select.Option value="FIXED">Giảm tiền cố định</Select.Option>
              <Select.Option value="PERCENTAGE">Giảm phần trăm</Select.Option>
            </Select>
          </Form.Item>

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
                    <InputNumber min={1000} step={1000} style={{ width: "100%" }} />
                  </Form.Item>
                );
              } else if (type === "PERCENTAGE") {
                return (
                  <Form.Item
                    name="discountPercentage"
                    label="Phần trăm giảm (%)"
                    rules={[{ required: true, message: "Nhập phần trăm giảm" }]}
                  >
                    <InputNumber min={1} max={100} style={{ width: "100%" }} />
                  </Form.Item>
                );
              }
              return null;
            }}
          </Form.Item>

          <Form.Item
            name="minOrderValue"
            label="Giá trị đơn hàng tối thiểu (₫)"
            rules={[{ required: true, message: "Nhập giá trị tối thiểu" }]}
          >
            <InputNumber min={0} step={1000} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="maxUsagePerUser" label="Số lần / người">
            <InputNumber min={1} />
          </Form.Item>

          <Form.Item name="totalUsageLimit" label="Tổng lượt sử dụng">
            <InputNumber min={1} />
          </Form.Item>

          <Form.Item
            name="startDate"
            label="Ngày bắt đầu"
            rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}
          >
            {/* 👈 Thêm: format cho DatePicker để match payload */}
            <DatePicker showTime style={{ width: "100%" }} format="YYYY-MM-DD HH:mm:ss" />
          </Form.Item>

          <Form.Item
            name="endDate"
            label="Ngày kết thúc"
            rules={[{ required: true, message: "Chọn ngày kết thúc" }]}
          >
            {/* 👈 Thêm: format và disabledDate để endDate > startDate */}
            <DatePicker 
              showTime 
              style={{ width: "100%" }} 
              format="YYYY-MM-DD HH:mm:ss"
              disabledDate={(current) => {
                const startDate = form.getFieldValue('startDate');
                return startDate ? current && current < startDate : false;
              }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminCouponListPage;