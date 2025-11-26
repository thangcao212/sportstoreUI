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
  Switch,
  InputNumber,
  Image,
  Upload,
  ColorPicker,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ReloadOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import api from "../../api/axiosConfig";

const AdminBannerListPage = () => {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [form] = Form.useForm();
  const [previewImage, setPreviewImage] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);

  // 📌 Fetch danh sách banner
  const fetchBanners = async (page = 1, size = 10) => {
    try {
      setLoading(true);
      const res = await api.get(`/api/banners?page=${page - 1}&size=${size}`);
      const pageData = res.data;
      setBanners(pageData.data || []);
      setPagination({
        current: pageData.currentPage + 1,
        pageSize: pageData.pageSize,
        total: pageData.totalElements,
      });
    } catch (err) {
      console.error(err);
      message.error("Không thể tải danh sách banner");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // 📌 Submit form (create/update)
  const handleSubmit = async (values) => {
    try {
      // Kiểm tra ảnh khi tạo mới
      if (!editingBanner && !uploadedFile) {
        message.error("Vui lòng chọn ảnh banner");
        return;
      }

      const formData = new FormData();
      // Thêm các trường dữ liệu cơ bản
      formData.append("title", values.title || "");
      formData.append("subtitle", values.subtitle || "");
      formData.append("description", values.description || "");
      formData.append("buttonText", values.buttonText || "");
      formData.append("linkUrl", values.linkUrl || "");
      formData.append("displayOrder", values.displayOrder || 1);
      formData.append("active", values.active ? "true" : "false");

      // Xử lý màu sắc
      if (values.buttonColor) {
        if (typeof values.buttonColor === 'object') {
          formData.append("buttonColor", values.buttonColor.toHexString());
        } else {
          formData.append("buttonColor", values.buttonColor);
        }
      }

      // Xử lý file ảnh - QUAN TRỌNG: chỉ append file thực tế với key "image" để match backend
      if (uploadedFile) {
        formData.append("image", uploadedFile);
        // Nếu update và có file mới, append imageIdToDelete để xóa ảnh cũ
        if (editingBanner && editingBanner.imageId) {
          formData.append("imageIdToDelete", editingBanner.imageId);
        }
      }

      console.log("FormData contents:");
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }

      // Gọi API
      if (editingBanner) {
        await api.put(`/api/banners/${editingBanner.id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        message.success("Cập nhật banner thành công");
      } else {
        await api.post("/api/banners", formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
        message.success("Tạo banner mới thành công");
      }

      setModalVisible(false);
      form.resetFields();
      setEditingBanner(null);
      setPreviewImage(null);
      setUploadedFile(null);
      fetchBanners(pagination.current, pagination.pageSize);
    } catch (err) {
      console.error("Lỗi khi lưu banner:", err);
      message.error(err.response?.data?.message || "Lưu thất bại");
    }
  };

  // 📌 Xóa banner
  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/banners/${id}`);
      message.success("Xóa banner thành công");
      fetchBanners(pagination.current, pagination.pageSize);
    } catch (err) {
      message.error(err.response?.data?.message || "Xóa thất bại");
    }
  };

  // 📌 Xử lý upload ảnh
  const handleUpload = (info) => {
    if (info.fileList.length > 0) {
      const file = info.fileList[0].originFileObj;
      setUploadedFile(file);
      setPreviewImage(URL.createObjectURL(file));
    } else {
      setUploadedFile(null);
      setPreviewImage(null);
    }
  };

  // 📌 Xử lý khi mở modal chỉnh sửa
  const handleEdit = (record) => {
    setEditingBanner(record);
    setModalVisible(true);
   
    // Chuẩn bị giá trị cho form
    const formValues = { ...record };
   
    // Nếu có buttonColor, giữ nguyên string cho ColorPicker
    if (record.buttonColor) {
      formValues.buttonColor = record.buttonColor;
    }
    // Không set uploadedFile, chỉ set preview từ URL hiện tại
    setPreviewImage(record.imageUrl);
   
    form.setFieldsValue(formValues);
  };

  // 📌 Xử lý khi đóng modal
  const handleCancel = () => {
    setModalVisible(false);
    setEditingBanner(null);
    setPreviewImage(null);
    setUploadedFile(null);
    form.resetFields();
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "Ảnh",
      dataIndex: "imageUrl",
      width: 120,
      render: (url) => (
        <Image
          src={url}
          width={80}
          height={80}
          style={{ objectFit: "cover", borderRadius: 6 }}
          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
        />
      ),
    },
    { title: "Title", dataIndex: "title", width: 180 },
    { title: "Subtitle", dataIndex: "subtitle", ellipsis: true },
    {
      title: "Active",
      dataIndex: "active",
      width: 80,
      render: (val) => <Switch checked={val} disabled />,
    },
    {
      title: "Order",
      dataIndex: "displayOrder",
      width: 80,
    },
    {
      title: "Actions",
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
          />
          <Popconfirm
            title="Xác nhận xóa?"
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
      <Space
        style={{ marginBottom: 16, width: "100%", justifyContent: "space-between" }}
      >
        <h2>🎨 Quản lý Banner</h2>
        <Space>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditingBanner(null);
              setPreviewImage(null);
              setUploadedFile(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            Thêm mới
          </Button>
          <Button icon={<ReloadOutlined />} onClick={() => fetchBanners()}>
            Làm mới
          </Button>
        </Space>
      </Space>
      <Table
        columns={columns}
        dataSource={banners}
        rowKey="id"
        loading={loading}
        pagination={{
          current: pagination.current,
          total: pagination.total,
          pageSize: pagination.pageSize,
          onChange: (page, size) => fetchBanners(page, size),
        }}
        scroll={{ x: 800 }}
      />
      {/* Modal Add / Edit */}
      <Modal
        title={editingBanner ? "Chỉnh sửa Banner" : "Thêm Banner mới"}
        open={modalVisible}
        onCancel={handleCancel}
        onOk={() => form.submit()}
        width={600}
        okText={editingBanner ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
      >
        <Form layout="vertical" form={form} onFinish={handleSubmit}>
          <Form.Item
            label="Title"
            name="title"
            rules={[{ required: true, message: 'Vui lòng nhập tiêu đề' }]}
          >
            <Input placeholder="VD: Summer Sale 2025" />
          </Form.Item>
          <Form.Item label="Subtitle" name="subtitle">
            <Input placeholder="VD: Up to 50% off" />
          </Form.Item>
          <Form.Item label="Description" name="description">
            <Input.TextArea rows={3} placeholder="Mô tả chi tiết về banner" />
          </Form.Item>
          <Form.Item label="Button Text" name="buttonText">
            <Input placeholder="VD: Shop now" />
          </Form.Item>
          <Form.Item label="Button Color" name="buttonColor">
            <ColorPicker
              format="hex"
              showText
              presets={[
                {
                  label: 'Màu đề xuất',
                  colors: [
                    '#FF4D4F', // Red
                    '#FF7A45', // Orange
                    '#FAAD14', // Gold
                    '#52C41A', // Green
                    '#1890FF', // Blue
                    '#722ED1', // Purple
                    '#EB2F96', // Magenta
                    '#000000', // Black
                  ],
                },
              ]}
            />
          </Form.Item>
          <Form.Item label="Link" name="linkUrl">
            <Input placeholder="/products" />
          </Form.Item>
          <Form.Item label="Display Order" name="displayOrder">
            <InputNumber min={1} defaultValue={1} />
          </Form.Item>
          <Form.Item label="Active" name="active" valuePropName="checked">
            <Switch defaultChecked />
          </Form.Item>
          {/* Upload Ảnh - ĐƠN GIẢN HÓA, không dùng name để tránh conflict với form values */}
          <Form.Item
            label="Banner Image"
            required={!editingBanner}
          >
            <Upload
              listType="picture"
              maxCount={1}
              beforeUpload={() => false} // Ngăn auto-upload
              onChange={handleUpload}
              accept="image/*"
            >
              <Button icon={<UploadOutlined />}>
                {uploadedFile || previewImage ? 'Thay đổi ảnh' : 'Chọn ảnh'}
              </Button>
            </Upload>
            {!editingBanner && (
              <div style={{ color: '#ff4d4f', fontSize: '12px', marginTop: '4px' }}>
                * Ảnh banner là bắt buộc
              </div>
            )}
            {editingBanner && previewImage && !uploadedFile && (
              <div style={{ color: '#666', fontSize: '12px', marginTop: '4px' }}>
                Ảnh hiện tại sẽ được giữ nguyên nếu không thay đổi
              </div>
            )}
          </Form.Item>
          {/* Preview ảnh */}
          {previewImage && (
            <div style={{ marginTop: 10 }}>
              <div style={{ marginBottom: 8, fontWeight: 500 }}>Preview:</div>
              <Image
                src={previewImage}
                width="100%"
                style={{
                  borderRadius: 8,
                  maxHeight: 200,
                  objectFit: 'cover'
                }}
                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII="
              />
            </div>
          )}
        </Form>
      </Modal>
    </div>
  );
};

export default AdminBannerListPage;