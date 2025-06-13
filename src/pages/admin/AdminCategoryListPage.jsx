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
} from "antd";
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
} from "@ant-design/icons";
import categoryService from "../../api/categoryService";
import productService from "../../api/productService";

const AdminCategoryListPage = () => {
  const [categories, setCategories] = useState([]);
  const [treeData, setTreeData] = useState([]);
  const [pagedData, setPagedData] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 5,
    total: 0,
  });
  const [searchText, setSearchText] = useState("");

  const [modalVisible, setModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form] = Form.useForm();

  const [hierarchyModalVisible, setHierarchyModalVisible] = useState(false);
  const [hierarchyInput, setHierarchyInput] = useState("");

  const [productsModalVisible, setProductsModalVisible] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetchAllCategories();
    fetchPagedCategories();
  }, [pagination.current, pagination.pageSize, searchText]); // Phụ thuộc vào current, pageSize và searchText

  const fetchAllCategories = async () => {
    try {
      const all = await categoryService.getAllCategories();
      setCategories(all);
      setTreeData(buildTree(all));
    } catch (err) {
      message.error("Lỗi khi tải cây danh mục.");
    }
  };

  const fetchPagedCategories = async () => {
    try {
      const pageResponse = await categoryService.getCategoriesPage({
        page: pagination.current - 1, // API thường yêu cầu page bắt đầu từ 0
        size: pagination.pageSize,
      });

      const idToNameMap = {};
      pageResponse.data.forEach((cat) => (idToNameMap[cat.id] = cat.name));

      const processed = await Promise.all(
        pageResponse.data.map(async (cat) => {
          const productList = await productService.getProductsByCategory(cat.id);
          const productCount = productList.length;
          console.log(`Danh mục ${cat.name} (ID: ${cat.id}) có ${productCount} sản phẩm:`, productList);
          return {
            ...cat,
            childrenNames: (cat.childrenIds || [])
              .map((id) => idToNameMap[id])
              .filter(Boolean),
            productCount,
            productList,
          };
        })
      );

      // Lọc theo tìm kiếm
      const filteredData = processed.filter((cat) =>
        cat.name.toLowerCase().includes(searchText.toLowerCase())
      );

      setPagedData(filteredData);
      setTotalElements(pageResponse.totalElements || 0);

      // Cập nhật lại pagination với total mới
      setPagination((prev) => ({
        ...prev,
        total: pageResponse.totalElements || 0,
      }));
    } catch (err) {
      message.error("Lỗi khi tải danh mục phân trang.");
      setPagedData([]);
      setTotalElements(0);
    }
  };

  const handleTableChange = (newPagination) => {
    setPagination({
      current: newPagination.current,
      pageSize: newPagination.pageSize,
      total: newPagination.total,
    });
  };

  const buildTree = (list, parentId = null, level = 1) =>
    list
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        title: item.name,
        key: item.id,
        icon: getIconByLevel(level),
        className: `tree-level-${level}`,
        children: buildTree(list, item.id, level + 1),
      }));

  const getIconByLevel = (level) => {
    switch (level) {
      case 1:
        return <span style={{ marginRight: 4, color: "#1890ff" }}>🏷️</span>;
      case 2:
        return <span style={{ marginRight: 4, color: "#52c41a" }}>📂</span>;
      default:
        return <span style={{ marginRight: 4, color: "#fa8c16" }}>📌</span>;
    }
  };

  const openCreateModal = () => {
    setIsEditMode(false);
    setEditingCategory(null);
    form.resetFields();
    setModalVisible(true);
  };

  const openEditModal = (category) => {
    setIsEditMode(true);
    setEditingCategory(category);
    form.setFieldsValue({
      name: category.name,
      description: category.description,
      parentId: category.parentId || null,
    });
    setModalVisible(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (isEditMode && editingCategory) {
        await categoryService.updateCategory(editingCategory.id, values);
        message.success("Cập nhật danh mục thành công.");
      } else {
        await categoryService.createCategory(values);
        message.success("Tạo danh mục thành công.");
      }
      setModalVisible(false);
      fetchAllCategories();
      fetchPagedCategories();
    } catch (err) {
      message.error(err.message || "Lỗi khi xử lý danh mục.");
    }
  };

  const handleDeleteCategory = async (category) => {
    if (category.childrenNames?.length > 0) {
      message.error("Không thể xóa danh mục có danh mục con!");
      return;
    }
    if (category.productCount > 0) {
      message.error("Không thể xóa danh mục đang có sản phẩm liên quan!");
      return;
    }

    try {
      await categoryService.deleteCategory(category.id);
      message.success("Xóa danh mục thành công.");
      fetchAllCategories();
      fetchPagedCategories();
    } catch (err) {
      message.error(err.message || "Không thể xóa danh mục.");
    }
  };

  const handleConfirmHierarchy = async () => {
    if (!hierarchyInput.trim()) return message.warning("Nhập chuỗi danh mục.");
    const names = hierarchyInput.split(">").map((s) => s.trim()).filter(Boolean);
    if (!names.length) return message.warning("Nhập đúng định dạng.");
    try {
      const leaf = await categoryService.createCategoryHierarchy(names);
      message.success(`Đã tạo: ${leaf.name}`);
      setHierarchyInput("");
      setHierarchyModalVisible(false);
      fetchAllCategories();
      fetchPagedCategories();
    } catch (err) {
      message.error(err.message || "Lỗi khi tạo chuỗi danh mục.");
    }
  };

  const handleViewProducts = async (category) => {
    setSelectedCategory(category);
    try {
      const productList = await productService.getProductsByCategory(category.id);
      setProducts(productList);
      setProductsModalVisible(true);
    } catch (err) {
      message.error("Lỗi khi tải danh sách sản phẩm.");
    }
  };

  const handleDeleteProduct = async (productId) => {
    try {
      await productService.deleteProduct(productId);
      message.success("Xóa sản phẩm thành công.");
      setProducts(products.filter((product) => product.id !== productId));
      fetchPagedCategories();
    } catch (err) {
      message.error(err.message || "Không thể xóa sản phẩm.");
    }
  };

  const handleEditProduct = (product) => {
    window.location.href = `/admin/products/edit/${product.id}`;
  };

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
    },
    {
      title: "Ảnh",
      dataIndex: "images",
      render: (images) =>
        images?.length > 0 ? (
          <img
            src={images[0].imageUrl}
            alt="product"
            style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 4 }}
          />
        ) : (
          "—"
        ),
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EditOutlined />}
            onClick={() => handleEditProduct(record)}
            size="small"
            type="primary"
          >
            Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa sản phẩm này?"
            onConfirm={() => handleDeleteProduct(record.id)}
          >
            <Button icon={<DeleteOutlined />} size="small" danger>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const columns = [
    {
      title: "Tên",
      dataIndex: "name",
      render: (text) => <span style={{ fontWeight: 500 }}>{text}</span>,
    },
    {
      title: "Mô tả",
      dataIndex: "description",
      render: (text) => text || "—",
    },
    {
      title: "Danh mục cha",
      dataIndex: "parentName",
      render: (text) => text || "—",
    },
    {
      title: "Danh mục con",
      dataIndex: "childrenNames",
      render: (list) =>
        list?.length > 0
          ? list.map((name) => <Tag color="blue" key={name}>{name}</Tag>)
          : "—",
    },
    {
      title: "Số lượng sản phẩm",
      dataIndex: "productCount",
      render: (count) => <Tag color={count > 0 ? "green" : "default"}>{count}</Tag>,
    },
    {
      title: "Thao tác",
      render: (_, record) => (
        <Space>
          <Button
            icon={<EyeOutlined />}
            onClick={() => handleViewProducts(record)}
            size="small"
          >
            Xem sản phẩm
          </Button>
          <Button
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
            size="small"
            type="primary"
          >
            Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa danh mục này?"
            onConfirm={() => handleDeleteCategory(record)}
          >
            <Button icon={<DeleteOutlined />} size="small" danger>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card title="📋 Danh sách danh mục" style={{ margin: 24, borderRadius: 8 }}>
      <Space wrap style={{ marginBottom: 16 }}>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal}>
          Thêm danh mục
        </Button>
        <Button icon={<PlusOutlined />} onClick={() => setHierarchyModalVisible(true)}>
          Tạo chuỗi phân cấp
        </Button>
        <SearchInput
          placeholder="Tìm kiếm danh mục..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={{ width: 200 }}
          allowClear
        />
      </Space>

      <div style={{ marginBottom: 24 }}>
        <h4>Cấu trúc danh mục</h4>
        <Tree
          className="category-tree"
          treeData={treeData}
          defaultExpandAll
          showIcon
          draggable
          onDrop={(info) => {
            console.log("Drop event:", info);
          }}
        />
      </div>

      <Table
        dataSource={pagedData}
        rowKey="id"
        size="middle"
        columns={columns}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          showSizeChanger: true,
          total: totalElements,
          showTotal: (total, range) => (
            <div>{range[0]}-{range[1]} trên {total} danh mục</div>
          ),
        }}
        onChange={handleTableChange}
      />

      <Modal
        title={isEditMode ? "Sửa danh mục" : "Thêm danh mục"}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        okText={isEditMode ? "Cập nhật" : "Thêm"}
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên danh mục"
            rules={[{ required: true, message: "Vui lòng nhập tên danh mục!" }]}
          >
            <Input placeholder="Nhập tên danh mục" />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea placeholder="Nhập mô tả (không bắt buộc)" rows={3} />
          </Form.Item>
          <Form.Item name="parentId" label="Danh mục cha">
            <Select allowClear placeholder="Không có (cấp gốc)">
              {categories
                .filter((cat) => !isEditMode || cat.id !== editingCategory?.id)
                .map((cat) => (
                  <Select.Option key={cat.id} value={cat.id}>
                    {cat.name}
                  </Select.Option>
                ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Tạo chuỗi danh mục phân cấp"
        open={hierarchyModalVisible}
        onCancel={() => setHierarchyModalVisible(false)}
        onOk={handleConfirmHierarchy}
        okText="Tạo"
        cancelText="Hủy"
      >
        <Input.TextArea
          placeholder="Ví dụ: Đồ thể thao > Vợt > Vợt Tennis"
          rows={3}
          value={hierarchyInput}
          onChange={(e) => setHierarchyInput(e.target.value)}
        />
      </Modal>

      <Modal
        title={`Sản phẩm thuộc danh mục: ${selectedCategory?.name}`}
        open={productsModalVisible}
        onCancel={() => setProductsModalVisible(false)}
        footer={null}
        width={800}
      >
        {products.length > 0 ? (
          <Table
            dataSource={products}
            columns={productColumns}
            rowKey="id"
            pagination={false}
            size="small"
          />
        ) : (
          <p style={{ textAlign: "center", color: "#888" }}>
            Không có sản phẩm nào thuộc danh mục này.
          </p>
        )}
      </Modal>

      <style>{`
        .category-tree .ant-tree {
          background-color: #f5f5f5;
          padding: 16px;
          border-radius: 8px;
          font-size: 14px;
          line-height: 1.6;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }
        .category-tree .ant-tree-node-content-wrapper {
          border-radius: 6px;
          padding: 4px 8px;
          transition: background 0.2s ease;
        }
        .category-tree .ant-tree-node-content-wrapper:hover {
          background-color: #e6f7ff;
        }
        .category-tree .ant-tree-title {
          font-weight: 500;
        }
        .category-tree .tree-level-1 .ant-tree-title {
          color: #1f1f1f;
          font-weight: 600;
        }
        .category-tree .tree-level-2 .ant-tree-title {
          color: #3c3c3c;
        }
        .category-tree .tree-level-3 .ant-tree-title {
          color: #5c5c5c;
          font-style: italic;
        }
        .ant-table-thead > tr > th {
          background-color: #fafafa;
          font-weight: 600;
        }
        .ant-table-row:hover {
          background-color: #f5f5f5;
        }
      `}</style>
    </Card>
  );
};

export default AdminCategoryListPage;