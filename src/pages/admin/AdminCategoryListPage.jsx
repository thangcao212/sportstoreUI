import React, { useEffect, useState } from "react";
import {
  Tree,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Popconfirm,
  message,
  Card,
  Input as SearchInput,
  Tag,
  Upload,
  Image,
  Row,
  Col,
  Divider,
  Tooltip,
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  DeleteFilled,
  InfoCircleOutlined,
  FolderOutlined,
  
  FolderOpenOutlined,
} from "@ant-design/icons";
import categoryService from "../../api/categoryService";
import productService from "../../api/productService";

const { TextArea } = Input;
const { Option } = Select;

const AdminCategoryListPage = () => {
  // State quản lý danh sách và hiển thị
  const [categories, setCategories] = useState([]);
  const [treeData, setTreeData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [searchText, setSearchText] = useState("");

  // State quản lý modal danh mục
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form] = Form.useForm();

  // State quản lý ảnh
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  // State quản lý modal khác
  const [hierarchyModalVisible, setHierarchyModalVisible] = useState(false);
  const [hierarchyInput, setHierarchyInput] = useState("");
  const [productsModalVisible, setProductsModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);

  // State loading
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Fetch danh sách danh mục khi component mount
  useEffect(() => {
    fetchAllCategories();
  }, []);

  // Filter danh sách khi searchText thay đổi
  useEffect(() => {
    const filtered = categories.filter((cat) =>
      cat.name.toLowerCase().includes(searchText.toLowerCase())
    );
    setFilteredData(filtered);
    setPagination((prev) => ({ ...prev, total: filtered.length, current: 1 }));
  }, [categories, searchText]);

  // Hàm fetch tất cả danh mục
  const fetchAllCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryService.getAllCategories();
      const all = response || [];
      console.log("Fetched categories:", all);
      setCategories(all);
      setTreeData(buildTree(all));
    } catch (err) {
      console.error("Fetch error:", err);
      message.error("Lỗi khi tải danh sách danh mục.");
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  // Hàm xây dựng cây danh mục
  const buildTree = (list, parentId = null, level = 1) =>
    list
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        title: (
          <Space>
            {item.imageUrl && (
              <Image
                src={item.imageUrl}
                width={20}
                height={20}
                preview={false}
                style={{ 
                  borderRadius: 4,
                  objectFit: 'cover'
                }}
                fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHZpZXdCb3g9IjAgMCAyMCAyMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjIwIiBoZWlnaHQ9IjIwIiByeD0iNCIgZmlsbD0iI0Y1RjVGNSIvPgo8cGF0aCBkPSJNMTIgN0g4VjEySDEyVjdaIiBmaWxsPSIjQ0NDQ0NDIi8+Cjwvc3ZnPgo="
              />
            )}
            {getIconByLevel(level)} 
            <span style={{ 
              fontWeight: level === 1 ? 600 : 400,
              color: level === 1 ? '#1890ff' : level === 2 ? '#52c41a' : '#fa8c16'
            }}>
              {item.name}
            </span>
            {item.productCount > 0 && (
              <Tag color="blue" size="small">
                {item.productCount} SP
              </Tag>
            )}
          </Space>
        ),
        key: item.id,
        icon: getIconByLevel(level),
        className: `tree-level-${level}`,
        children: buildTree(list, item.id, level + 1),
      }));

  // Hàm lấy icon theo level
  const getIconByLevel = (level) => {
    switch (level) {
      case 1:
        return <FolderOpenOutlined style={{ color: '#1890ff' }} />;
      case 2:
        return <FolderOutlined style={{ color: '#52c41a' }} />;
      default:
        return <FolderOutlined style={{ color: '#fa8c16' }} />;
    }
  };

  // Hàm lấy dữ liệu phân trang
  const getPagedData = () => {
    const { current, pageSize } = pagination;
    const start = (current - 1) * pageSize;
    const end = start + pageSize;
    return filteredData.slice(start, end);
  };

  // Hàm xử lý thay đổi phân trang
  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
      total: filteredData.length,
    });
  };

  // ========== MODAL DANH MỤC ==========

  // Mở modal tạo mới
  const openCreateModal = () => {
    setIsEditMode(false);
    setEditingCategory(null);
    setImageFile(null);
    setImagePreview(null);
    form.resetFields();
    setModalVisible(true);
  };

  // Mở modal chỉnh sửa
  const openEditModal = (category) => {
    console.log("Editing category:", category);
    setIsEditMode(true);
    setEditingCategory(category);
    setImageFile(null);
    setImagePreview(category.imageUrl || null);
    
    form.setFieldsValue({
      name: category.name,
      description: category.description,
      parentId: category.parentId || null,
    });
    setModalVisible(true);
  };

  // Xử lý submit form
  const handleSubmit = async (values) => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("name", values.name);
      if (values.description) formData.append("description", values.description);
      if (values.parentId) formData.append("parentId", values.parentId);

      // Xử lý ảnh
      if (imageFile) {
        formData.append("image", imageFile);
        console.log("Appending new image file:", imageFile.name);
        if (isEditMode && editingCategory?.imageId) {
          formData.append("imageIdToDelete", editingCategory.imageId);
        }
      } else if (isEditMode && !imagePreview && editingCategory?.imageUrl) {
        // Người dùng đã xóa ảnh
        formData.append("removeImage", "true");
        if (editingCategory?.imageId) {
          formData.append("imageIdToDelete", editingCategory.imageId);
        }
      }

      console.log("FormData for submit:");
      for (let [key, value] of formData.entries()) {
        console.log(key, value);
      }

      if (isEditMode && editingCategory) {
        await categoryService.updateCategory(editingCategory.id, formData);
        message.success("✅ Cập nhật danh mục thành công!");
      } else {
        await categoryService.createCategory(formData);
        message.success("✅ Tạo danh mục thành công!");
      }
      
      setModalVisible(false);
      fetchAllCategories();
    } catch (err) {
      console.error("Submit error:", err);
      message.error(err.message || "❌ Lỗi khi xử lý danh mục.");
    } finally {
      setSubmitting(false);
    }
  };

  // ========== XỬ LÝ ẢNH ==========

  // Xử lý khi chọn ảnh
  const handleImageChange = (info) => {
    const file = info.fileList[0]?.originFileObj;
    if (file) {
      // Kiểm tra kích thước file (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        message.error("❌ Kích thước ảnh không được vượt quá 2MB!");
        return;
      }
      
      // Kiểm tra loại file
      if (!file.type.startsWith('image/')) {
        message.error("❌ Vui lòng chọn file ảnh!");
        return;
      }

      // Tạo preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target.result);
        setImageFile(file);
      };
      reader.readAsDataURL(file);
    }
  };

  // Xóa ảnh
  const handleRemoveImage = () => {
    setImagePreview(null);
    setImageFile(null);
  };

  // Props cho upload component
  const uploadProps = {
    beforeUpload: () => false,
    maxCount: 1,
    showUploadList: false,
    accept: "image/*",
    onChange: handleImageChange,
  };

  // ========== XỬ LÝ DANH MỤC ==========

  // Xóa danh mục
  const handleDeleteCategory = async (category) => {
    if (category.childrenIds?.length > 0) {
      message.error("❌ Không thể xóa danh mục có danh mục con!");
      return;
    }
    if (category.productCount > 0) {
      message.error("❌ Không thể xóa danh mục đang có sản phẩm!");
      return;
    }

    try {
      await categoryService.deleteCategory(category.id);
      message.success("✅ Xóa danh mục thành công!");
      fetchAllCategories();
    } catch (err) {
      message.error(err.message || "❌ Không thể xóa danh mục.");
    }
  };

  // ========== CHUỖI PHÂN CẤP ==========

  // Xác nhận tạo chuỗi phân cấp
  const handleConfirmHierarchy = async () => {
    if (!hierarchyInput.trim()) {
      message.warning("⚠️ Vui lòng nhập chuỗi danh mục!");
      return;
    }
    
    const names = hierarchyInput.split(">").map((s) => s.trim()).filter(Boolean);
    if (!names.length) {
      message.warning("⚠️ Vui lòng nhập đúng định dạng!");
      return;
    }

    try {
      const response = await categoryService.createCategoryHierarchy(names);
      const leaf = response.data || {};
      message.success(`✅ Đã tạo chuỗi danh mục: ${leaf.name}`);
      setHierarchyInput("");
      setHierarchyModalVisible(false);
      fetchAllCategories();
    } catch (err) {
      message.error(err.message || "❌ Lỗi khi tạo chuỗi danh mục.");
    }
  };

  // ========== QUẢN LÝ SẢN PHẨM ==========

  // Xem sản phẩm theo danh mục
  const handleViewProducts = async (category) => {
    setSelectedCategory(category);
    try {
      const productList = await productService.getProductsByCategory(category.id);
      setProducts(productList);
      setProductsModalVisible(true);
    } catch (err) {
      message.error("❌ Lỗi khi tải danh sách sản phẩm.");
    }
  };

  // Xóa sản phẩm
  const handleDeleteProduct = async (productId) => {
    try {
      await productService.deleteProduct(productId);
      message.success("✅ Xóa sản phẩm thành công!");
      setProducts(products.filter((product) => product.id !== productId));
      fetchAllCategories(); // Refresh counts
    } catch (err) {
      message.error(err.message || "❌ Không thể xóa sản phẩm.");
    }
  };

  // Sửa sản phẩm
  const handleEditProduct = (product) => {
    window.location.href = `/admin/products/edit/${product.id}`;
  };

  // ========== COLUMNS CONFIG ==========

  // Columns cho bảng sản phẩm
  const productColumns = [
    {
      title: "Tên sản phẩm",
      dataIndex: "name",
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: "Giá",
      dataIndex: "price",
      render: (price) => `${price?.toLocaleString() || 0} đ`,
    },
    {
      title: "Tồn kho",
      dataIndex: "stockQuantity",
      align: 'center',
    },
    {
      title: "Ảnh",
      dataIndex: "images",
      align: 'center',
      render: (images) =>
        images?.length > 0 ? (
          <Image
            src={images[0].imageUrl}
            alt="product"
            width={40}
            height={40}
            style={{ 
              objectFit: 'cover', 
              borderRadius: 4 
            }}
            preview={false}
            fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iNCIgZmlsbD0iI0Y1RjVGNSIvPgo8cGF0aCBkPSJNMTYgMTZIMjRWMjRIMTZWMTZaIiBmaWxsPSIjQ0NDQ0NDIi8+Cjwvc3ZnPgo="
          />
        ) : (
          <span style={{ color: '#999' }}>—</span>
        ),
    },
    {
      title: "Thao tác",
      align: 'center',
      render: (_, record) => (
        <Space>
          <Tooltip title="Sửa sản phẩm">
            <Button
              icon={<EditOutlined />}
              onClick={() => handleEditProduct(record)}
              size="small"
              type="primary"
            >
              Sửa
            </Button>
          </Tooltip>
          <Popconfirm
            title="Xác nhận xóa sản phẩm?"
            description="Bạn có chắc chắn muốn xóa sản phẩm này?"
            onConfirm={() => handleDeleteProduct(record.id)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Xóa sản phẩm">
              <Button icon={<DeleteOutlined />} size="small" danger>
                Xóa
              </Button>
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Columns cho bảng danh mục
  const columns = [
    {
      title: "Ảnh",
      dataIndex: "imageUrl",
      width: 80,
      align: 'center',
      render: (url) => url ? (
        <Image
          src={url}
          width={40}
          height={40}
          preview={true}
          style={{ 
            borderRadius: 4,
            objectFit: 'cover'
          }}
          fallback="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiByeD0iNCIgZmlsbD0iI0Y1RjVGNSIvPgo8cGF0aCBkPSJNMTYgMTZIMjRWMjRIMTZWMTZaIiBmaWxsPSIjQ0NDQ0NDIi8+Cjwvc3ZnPgo="
        />
      ) : (
        <span style={{ color: '#999' }}>—</span>
      ),
    },
    {
      title: "Tên danh mục",
      dataIndex: "name",
      render: (text, record) => (
        <Space>
          <span style={{ fontWeight: 500 }}>{text}</span>
          {record.productCount > 0 && (
            <Tag color="green" size="small">
              {record.productCount} SP
            </Tag>
          )}
        </Space>
      ),
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      render: (text) => text || <span style={{ color: '#999' }}>—</span>,
    },
    {
      title: "Danh mục cha",
      dataIndex: "parentName",
      render: (text) => text || <span style={{ color: '#999' }}>—</span>,
    },
    {
      title: "Số danh mục con",
      dataIndex: "childrenIds",
      align: 'center',
      render: (ids) => (
        <Tag color={ids?.length > 0 ? "blue" : "default"}>
          {ids?.length || 0}
        </Tag>
      ),
    },
    {
      title: "Thao tác",
      align: 'center',
      width: 200,
      render: (_, record) => (
        <Space>
          <Tooltip title="Xem sản phẩm">
            <Button
              icon={<EyeOutlined />}
              onClick={() => handleViewProducts(record)}
              size="small"
            >
              Sản phẩm
            </Button>
          </Tooltip>
          <Tooltip title="Sửa danh mục">
            <Button
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
              size="small"
              type="primary"
            >
              Sửa
            </Button>
          </Tooltip>
          <Popconfirm
            title="Xác nhận xóa danh mục?"
            description="Bạn có chắc chắn muốn xóa danh mục này?"
            onConfirm={() => handleDeleteCategory(record)}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Tooltip title="Xóa danh mục">
              <Button 
                icon={<DeleteOutlined />} 
                size="small" 
                danger
                disabled={record.childrenIds?.length > 0 || record.productCount > 0}
              >
                Xóa
              </Button>
            </Tooltip>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const pagedData = getPagedData();

  return (
    <Card 
      title={
        <Space>
          <FolderOpenOutlined />
          Quản lý Danh mục Sản phẩm
        </Space>
      } 
      style={{ margin: 24, borderRadius: 8 }} 
      loading={loading}
    >
      {/* Header với các button */}
      <Space wrap style={{ marginBottom: 16 }}>
        <Button 
          type="primary" 
          icon={<PlusOutlined />} 
          onClick={openCreateModal}
          size="large"
        >
          Thêm danh mục
        </Button>
        <Button 
          icon={<PlusOutlined />} 
          onClick={() => setHierarchyModalVisible(true)}
          size="large"
        >
          Tạo chuỗi phân cấp
        </Button>
        <SearchInput
          placeholder="Tìm kiếm danh mục theo tên..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: 300 }}
          allowClear
          size="large"
        />
      </Space>

      {/* Cây danh mục */}
      <div style={{ marginBottom: 24 }}>
        <h4 style={{ marginBottom: 12, color: '#1890ff' }}>
          <FolderOutlined /> Cấu trúc danh mục
        </h4>
        <Card size="small" style={{ border: '1px solid #f0f0f0' }}>
          <Tree
            className="category-tree"
            treeData={treeData}
            defaultExpandAll
            showIcon
            selectable={false}
          />
        </Card>
      </div>

      {/* Bảng danh sách */}
      <Table
        dataSource={pagedData}
        rowKey="id"
        size="middle"
        columns={columns}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          showSizeChanger: true,
          showQuickJumper: true,
          total: pagination.total,
          showTotal: (total, range) => (
            <div>
              Hiển thị {range[0]}-{range[1]} trên {total} danh mục
            </div>
          ),
          pageSizeOptions: ['5', '10', '20', '50'],
        }}
        onChange={handleTableChange}
        scroll={{ x: 800 }}
      />

      {/* Modal Thêm/Sửa danh mục */}
      <Modal
        title={
          <div style={{ fontSize: '18px', fontWeight: '600' }}>
            {isEditMode ? (
              <><EditOutlined /> Chỉnh sửa Danh mục</>
            ) : (
              <><PlusOutlined /> Thêm Danh mục Mới</>
            )}
          </div>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        okText={isEditMode ? "Cập nhật" : "Thêm mới"}
        cancelText="Hủy bỏ"
        width={800}
        confirmLoading={submitting}
        okButtonProps={{ 
          style: { backgroundColor: '#1890ff', borderColor: '#1890ff' },
          loading: submitting 
        }}
        maskClosable={false}
      >
        <Divider />
        
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Row gutter={24}>
            {/* Cột thông tin cơ bản */}
            <Col span={12}>
              <div style={{ marginBottom: 24 }}>
                <h4 style={{ color: '#1890ff', marginBottom: 16, display: 'flex', alignItems: 'center' }}>
                  <InfoCircleOutlined style={{ marginRight: 8 }} />
                  Thông tin cơ bản
                </h4>
                
                <Form.Item
                  name="name"
                  label={
                    <span>
                      Tên danh mục <span style={{ color: 'red' }}>*</span>
                    </span>
                  }
                  rules={[{ 
                    required: true, 
                    message: "Vui lòng nhập tên danh mục!" 
                  }]}
                >
                  <Input 
                    placeholder="Nhập tên danh mục" 
                    size="large"
                    style={{ borderRadius: 6 }}
                  />
                </Form.Item>
                
                <Form.Item 
                  name="description" 
                  label="Mô tả danh mục"
                >
                  <TextArea 
                    placeholder="Nhập mô tả cho danh mục (không bắt buộc)" 
                    rows={4}
                    style={{ borderRadius: 6 }}
                    showCount
                    maxLength={500}
                  />
                </Form.Item>
                
                <Form.Item name="parentId" label="Danh mục cha">
                  <Select 
                    allowClear 
                    placeholder="Chọn danh mục cha (để trống nếu là danh mục gốc)"
                    size="large"
                    style={{ borderRadius: 6 }}
                  >
                    {categories
                      .filter((cat) => !isEditMode || cat.id !== editingCategory?.id)
                      .map((cat) => (
                        <Option key={cat.id} value={cat.id}>
                          <Space>
                            {cat.imageUrl && (
                              <Image
                                src={cat.imageUrl}
                                width={16}
                                height={16}
                                preview={false}
                                style={{ borderRadius: 2 }}
                              />
                            )}
                            {cat.name}
                          </Space>
                        </Option>
                      ))}
                  </Select>
                </Form.Item>
              </div>
            </Col>
            
            {/* Cột upload ảnh */}
            <Col span={12}>
              <div style={{ marginBottom: 24 }}>
                <h4 style={{ color: '#1890ff', marginBottom: 16, display: 'flex', alignItems: 'center' }}>
                  <UploadOutlined style={{ marginRight: 8 }} />
                  Ảnh danh mục
                  {!isEditMode && <span style={{ color: 'red', marginLeft: 4 }}>*</span>}
                </h4>
                
                {/* Preview ảnh */}
                <div style={{ textAlign: 'center', marginBottom: 20 }}>
                  {imagePreview ? (
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <Image
                        src={imagePreview}
                        width={180}
                        height={180}
                        style={{
                          borderRadius: 8,
                          objectFit: 'cover',
                          border: '2px solid #1890ff',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                        }}
                        preview={false}
                      />
                      <Button
                        type="primary"
                        danger
                        size="small"
                        icon={<DeleteFilled />}
                        style={{
                          position: 'absolute',
                          top: 8,
                          right: 8,
                          borderRadius: '50%',
                          width: 32,
                          height: 32,
                          minWidth: 32,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
                        }}
                        onClick={handleRemoveImage}
                      />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: 180,
                        height: 180,
                        border: '2px dashed #d9d9d9',
                        borderRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#999',
                        margin: '0 auto',
                        backgroundColor: '#fafafa',
                        transition: 'all 0.3s'
                      }}
                      className="upload-area"
                    >
                      <UploadOutlined style={{ fontSize: 32, marginBottom: 12, color: '#1890ff' }} />
                      <div style={{ fontSize: 14, fontWeight: 500 }}>Chưa có ảnh</div>
                      <div style={{ fontSize: 12, marginTop: 4 }}>Click để chọn ảnh</div>
                    </div>
                  )}
                </div>

                {/* Upload button */}
                <Upload {...uploadProps}>
                  <Button 
                    icon={<UploadOutlined />} 
                    block
                    size="large"
                    style={{ 
                      borderRadius: 6,
                      height: 40
                    }}
                    type={imagePreview ? "default" : "primary"}
                  >
                    {imagePreview ? "Thay đổi ảnh" : "Chọn ảnh từ máy"}
                  </Button>
                </Upload>

                {/* Thông báo và hướng dẫn */}
                <div style={{ 
                  marginTop: 12, 
                  padding: 12,
                  backgroundColor: '#f6ffed',
                  border: '1px solid #b7eb8f',
                  borderRadius: 6
                }}>
                  <div style={{ fontSize: 12, color: '#52c41a', lineHeight: 1.5 }}>
                    <strong>💡 Hướng dẫn:</strong>
                    <br />
                    • {isEditMode && editingCategory?.imageUrl && !imagePreview 
                      ? "Ảnh hiện tại sẽ bị xóa khỏi hệ thống"
                      : "Ảnh nên có tỷ lệ 1:1 (vuông)"}
                    <br />
                    • Dung lượng tối đa: 2MB
                    <br />
                    • Định dạng hỗ trợ: JPG, PNG, WebP
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Modal tạo chuỗi phân cấp */}
      <Modal
        title="🌳 Tạo Chuỗi Danh mục Phân cấp"
        open={hierarchyModalVisible}
        onCancel={() => setHierarchyModalVisible(false)}
        onOk={handleConfirmHierarchy}
        okText="Tạo chuỗi"
        cancelText="Hủy bỏ"
        width={500}
      >
        <div style={{ marginBottom: 16 }}>
          <p>Nhập chuỗi danh mục phân cấp, cách nhau bằng dấu <strong>&gt;</strong></p>
          <TextArea
            placeholder="Ví dụ: Đồ thể thao > Vợt > Vợt Tennis"
            rows={3}
            value={hierarchyInput}
            onChange={(e) => setHierarchyInput(e.target.value)}
            style={{ borderRadius: 6 }}
          />
        </div>
        <div style={{ 
          padding: 12, 
          backgroundColor: '#fff7e6', 
          border: '1px solid #ffd591',
          borderRadius: 6
        }}>
          <div style={{ fontSize: 12, color: '#fa8c16' }}>
            <strong>📝 Ví dụ:</strong>
            <br />
            • Đồ thể thao &gt; Vợt &gt; Vợt Tennis
            <br />
            • Quần áo &gt; Áo &gt; Áo thể thao
          </div>
        </div>
      </Modal>

      {/* Modal xem sản phẩm */}
      <Modal
        title={
          <Space>
            <EyeOutlined />
            Sản phẩm thuộc danh mục: 
            <span style={{ color: '#1890ff', fontWeight: 600 }}>
              {selectedCategory?.name}
            </span>
          </Space>
        }
        open={productsModalVisible}
        onCancel={() => setProductsModalVisible(false)}
        footer={null}
        width={900}
      >
        {products.length > 0 ? (
          <Table
            dataSource={products}
            columns={productColumns}
            rowKey="id"
            pagination={{ 
              pageSize: 5,
              showSizeChanger: false,
              showTotal: (total) => `Tổng ${total} sản phẩm`
            }}
            size="middle"
          />
        ) : (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px 0',
            color: '#999'
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
            <div style={{ fontSize: 16 }}>Không có sản phẩm nào thuộc danh mục này.</div>
          </div>
        )}
      </Modal>

      {/* Custom CSS */}
      <style>{`
        .category-tree .ant-tree {
          background-color: transparent;
          font-size: 14px;
          line-height: 1.6;
        }
        .category-tree .ant-tree-node-content-wrapper {
          border-radius: 6px;
          padding: 6px 12px;
          transition: all 0.2s ease;
        }
        .category-tree .ant-tree-node-content-wrapper:hover {
          background-color: #e6f7ff;
          transform: translateX(4px);
        }
        .category-tree .ant-tree-title {
          font-weight: 500;
        }
        .upload-area:hover {
          border-color: #1890ff;
          color: #1890ff;
        }
        .ant-table-thead > tr > th {
          background-color: #f0f8ff;
          font-weight: 600;
          color: #1890ff;
        }
        .ant-table-row:hover {
          background-color: #f6ffed !important;
        }
        .ant-card-head {
          border-bottom: 2px solid #1890ff;
        }
        .ant-card-head-title {
          font-weight: 600;
          color: #1890ff !important;
        }
      `}</style>
    </Card>
  );
};

export default AdminCategoryListPage;