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
  Tag,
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

  const fetchCoupons = async (page = 1, size = 10) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/coupons?page=${page - 1}&size=${size}`);
      setCoupons(res.data.data || []);
      setPagination({
        current: page,
        pageSize: size,
        total: res.data.totalElements || 0,
      });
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
      fetchCoupons(1, pagination.pageSize);
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Lưu thất bại";
      message.error(msg);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/coupons/${id}`);
      message.success("Xoá thành công");
      fetchCoupons(pagination.current, pagination.pageSize);
    } catch (error) {
      message.error("Xoá thất bại");
    }
  };

  const columns = [
    { title: "Mã", dataIndex: "code", key: "code", render: (t) => <b>{t}</b> },
    { title: "Mô tả", dataIndex: "description", key: "description" },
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
          return <b>{record.discountAmount?.toLocaleString()}₫</b>;
        }
        return (
          <span>
            <b>{record.discountPercentage}%</b>
            {record.maxDiscountAmount && (
              <Tag color="red" style={{ marginLeft: 8 }}>
                Tối đa {record.maxDiscountAmount.toLocaleString()}₫
              </Tag>
            )}
          </span>
        );
      },
    },
    {
      title: "Đơn tối thiểu",
      dataIndex: "minOrderValue",
      render: (v) => v?.toLocaleString() + "₫" || "0₫",
    },
    {
      title: "Hiệu lực",
      key: "date",
      render: (_, r) => (
        <span>
          {dayjs(r.startDate).format("DD/MM HH:mm")} →{" "}
          {dayjs(r.endDate).format("DD/MM HH:mm")}
        </span>
      ),
    },
    {
      title: "Hành động",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            size="small"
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
          <Popconfirm title="Xác nhận xoá?" onConfirm={() => handleDelete(record.id)}>
            <Button danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16, width: "100%" }} direction="vertical">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Title level={3}>Quản lý mã giảm giá</Title>
          <Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => {
                setEditingCoupon(null);
                form.resetFields();
                setModalVisible(true);
              }}
            >
              Thêm mã mới
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => fetchCoupons(pagination.current, pagination.pageSize)}
            >
              Làm mới
            </Button>
          </Space>
        </div>
      </Space>

      <Table
        columns={columns}
        dataSource={coupons}
        rowKey="id"
        loading={loading}
        pagination={{
          ...pagination,
          onChange: (page, pageSize) => fetchCoupons(page, pageSize),
        }}
      />

      {/* MODAL THÊM / SỬA */}
      <Modal
        title={editingCoupon ? "Chỉnh sửa mã giảm giá" : "Tạo mã giảm giá mới"}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingCoupon(null);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Huỷ"
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="code"
            label="Mã giảm giá"
            rules={[{ required: true, message: "Vui lòng nhập mã" }]}
          >
            <Input placeholder="SALE50, FREESHIP,..." style={{ textTransform: "uppercase" }} />
          </Form.Item>

          <Form.Item name="description" label="Mô tả (tuỳ chọn)">
            <Input.TextArea rows={2} placeholder="Giảm 30% tối đa 500k cho đơn từ 1 triệu..." />
          </Form.Item>

          <Form.Item
            name="type"
            label="Loại giảm giá"
            rules={[{ required: true, message: "Chọn loại giảm giá" }]}
          >
            <Select placeholder="Chọn loại">
              <Select.Option value="FIXED">Giảm tiền cố định</Select.Option>
              <Select.Option value="PERCENTAGE">Giảm theo phần trăm</Select.Option>
            </Select>
          </Form.Item>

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
                      formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                      parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                    />
                  </Form.Item>
                );
              }

              if (type === "PERCENTAGE") {
                return (
                  <>
                    <Form.Item
                      name="discountPercentage"
                      label="Phần trăm giảm (%)"
                      rules={[
                        { required: true, message: "Nhập phần trăm" },
                        { type: "number", min: 1, max: 99, message: "Phải từ 1 đến 99%" },
                      ]}
                    >
                      <InputNumber min={1} max={99} style={{ width: "100%" }} />
                    </Form.Item>

                    {/* BẮT BUỘC: Giới hạn tiền giảm tối đa */}
                    <Form.Item
                      name="maxDiscountAmount"
                      label={
                        <span>
                          Giới hạn tiền giảm tối đa (₫) <span style={{ color: "red" }}>*</span>
                        </span>
                      }
                      rules={[{ required: true, message: "BẮT BUỘC nhập giới hạn tiền giảm tối đa!" }]}
                      tooltip="Ví dụ: 30% nhưng tối đa chỉ giảm 500.000đ"
                    >
                      <InputNumber
                        min={1000}
                        step={10000}
                        style={{ width: "100%" }}
                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                        parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                      />
                    </Form.Item>

                    {/* TUỲ CHỌN: Giới hạn đơn hàng tối đa được áp */}
                    <Form.Item
                      name="maxApplicableOrderValue"
                      label="Chỉ áp dụng cho đơn tối đa (₫) (tuỳ chọn)"
                      tooltip="Nếu để trống = không giới hạn. Ví dụ: chỉ áp cho đơn dưới 5 triệu"
                    >
                      <InputNumber
                        min={0}
                        step={100000}
                        style={{ width: "100%" }}
                        placeholder="Ví dụ: 5000000"
                        formatter={(value) => (value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "")}
                        parser={(value) => value.replace(/\$\s?|(,*)/g, "")}
                      />
                    </Form.Item>
                  </>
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
            <InputNumber min={0} step={10000} style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item name="maxUsagePerUser" label="Số lần dùng mỗi người (tuỳ chọn)">
            <InputNumber min={1} style={{ width: "100%" }} placeholder="Không giới hạn = để trống" />
          </Form.Item>

          <Form.Item name="totalUsageLimit" label="Tổng lượt sử dụng (tuỳ chọn)">
            <InputNumber min={1} style={{ width: "100%" }} placeholder="Không giới hạn = để trống" />
          </Form.Item>

          <Form.Item
            name="startDate"
            label="Ngày bắt đầu"
            rules={[{ required: true, message: "Chọn ngày bắt đầu" }]}
          >
            <DatePicker showTime style={{ width: "100%" }} format="DD/MM/YYYY HH:mm" />
          </Form.Item>

          <Form.Item
            name="endDate"
            label="Ngày kết thúc"
            rules={[{ required: true, message: "Chọn ngày kết thúc" }]}
          >
            <DatePicker
              showTime
              style={{ width: "100%" }}
              format="DD/MM/YYYY HH:mm"
              disabledDate={(current) => {
                const start = form.getFieldValue("startDate");
                return start && current && current < start.startOf("day");
              }}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminCouponListPage;