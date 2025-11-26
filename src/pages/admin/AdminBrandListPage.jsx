import React, { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  message,
  Popconfirm,
  Space,
  Typography,
  Image, // 👈 Thêm import Image từ antd
} from "antd";
import { PlusOutlined, EditOutlined, DeleteOutlined, ReloadOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";

const { Title } = Typography;

const AdminBrandListPage = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBrand, setEditingBrand] = useState(null);
  const [form] = Form.useForm();

  // ✅ Gọi API lấy danh sách
  const fetchBrands = async (page = 1, size = 10) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/brands?page=${page - 1}&size=${size}`);
      // 👈 Fixed: Sử dụng pageData để tránh lỗi nếu structure không match, đảm bảo brands là array
      const pageData = res.data || {};
      const brandList = Array.isArray(pageData.data) ? pageData.data : (Array.isArray(pageData) ? pageData : []);
      setBrands(brandList);
      setPagination({ 
        current: page, 
        pageSize: size, 
        total: pageData.totalElements || brandList.length || 0 
      });
    } catch (error) {
      message.error("Không thể tải danh sách nhãn hàng");
      console.error("API Response:", error.response?.data || error.message);
      setBrands([]); // Đảm bảo luôn là array
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  // ✅ Submit form tạo / sửa
  const handleSubmit = async (values) => {
    try {
      const payload = {
        ...values,
      };

      if (editingBrand) {
        await api.put(`/api/brands/${editingBrand.id}`, payload);
        message.success("Cập nhật nhãn hàng thành công");
      } else {
        await api.post("/api/brands", payload);
        message.success("Tạo nhãn hàng thành công");
      }

      setModalVisible(false);
      form.resetFields();
      setEditingBrand(null);
      // 👈 Reset về page 1 sau khi tạo/sửa để thấy data mới
      setPagination(prev => ({ ...prev, current: 1 }));
      fetchBrands(1, pagination.pageSize);
    } catch (error) {
      message.error(error.message || "Lưu thất bại");
      console.error("Submit Error:", error.response?.data || error.message);
    }
  };

  // ✅ Xóa brand
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/brands/${id}`);
      message.success("Xóa nhãn hàng thành công");
      // 👈 Reset về page 1 sau khi xóa
      setPagination(prev => ({ ...prev, current: 1 }));
      fetchBrands(1, pagination.pageSize);
    } catch (error) {
      message.error(error.message || "Xóa thất bại");
      console.error("Delete Error:", error.response?.data || error.message);
    }
  };

  const columns = [
    { 
      title: "ID", 
      dataIndex: "id", 
      key: "id",
      width: 80,
    },
    { 
      title: "Tên", 
      dataIndex: "name", 
      key: "name",
      width: 200,
    },
    { 
      title: "Mô tả", 
      dataIndex: "description", 
      key: "description",
      ellipsis: true,
    },
    {
      title: "Logo",
      dataIndex: "logoUrl",
      key: "logoUrl",
      width: 100,
      render: (url) => url ? (
        <Image
          src={url}
          width={50}
          height={50}
          preview={true} // 👈 Cho phép preview khi click
          fallback="https://via.placeholder.com/50x50?text=No+Logo" // 👈 Placeholder nếu load fail
        />
      ) : (
        <div style={{ width: 50, height: 50, background: '#f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4 }}>
          Chưa có
        </div>
      ),
    },
    {
      title: "Hành động",
      key: "actions",
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => {
              setEditingBrand(record);
              setModalVisible(true);
              form.setFieldsValue(record);
            }}
          />
          <Popconfirm
            title="Xác nhận xóa?"
            description="Không thể khôi phục sau khi xóa."
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
        <Title level={3}>🏷️ Quản lý Nhãn Hàng</Title>
        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingBrand(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            Thêm mới
          </Button>
          <Button icon={<ReloadOutlined />} onClick={() => fetchBrands(pagination.current, pagination.pageSize)}>
            Làm mới
          </Button>
        </Space>
      </Space>

      <Table
        columns={columns}
        dataSource={brands} // 👈 Đảm bảo brands luôn là array
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onChange: (page, pageSize) => fetchBrands(page, pageSize),
        }}
      />

      {/* Modal Thêm / Sửa */}
      <Modal
        title={editingBrand ? "Chỉnh sửa Nhãn Hàng" : "Thêm Nhãn Hàng Mới"}
        open={modalVisible}
        onCancel={() => {
          setModalVisible(false);
          setEditingBrand(null);
          form.resetFields();
        }}
        okText="Lưu"
        cancelText="Hủy"
        onOk={() => form.submit()}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên Nhãn Hàng"
            rules={[{ required: true, message: "Vui lòng nhập tên nhãn hàng!" }]}
          >
            <Input placeholder="Nhập tên nhãn hàng (ví dụ: Nike)" />
          </Form.Item>

          <Form.Item
            name="description"
            label="Mô tả"
          >
            <Input.TextArea rows={3} placeholder="Mô tả chi tiết về nhãn hàng" />
          </Form.Item>

          <Form.Item
            name="logoUrl"
            label="URL Logo"
          >
            <Input placeholder="https://example.com/logo.png" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminBrandListPage;