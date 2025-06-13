import React, { useEffect, useState, useMemo } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Upload,
  Space,
  Popconfirm,
  Cascader,
  message,
  Spin,
  Row,
  Col,
  Carousel,
} from 'antd';
import { PlusOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { debounce } from 'lodash'; // Thêm lodash để debounce tìm kiếm
import productService from '../../api/productService';
import categoryService from '../../api/categoryService';

const AdminProductListPage = () => {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 5 });
  const [loading, setLoading] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();

  const [categories, setCategories] = useState([]);
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [sizes, setSizes] = useState([{ size: '', stockQuantity: 0 }]);

  const [searchParams, setSearchParams] = useState({
    searchValue: '',
    categoryId: null,
    minPrice: null,
    maxPrice: null,
    minStock: null,
    maxStock: null,
  });

  // Định nghĩa buildCascaderOptions trước useMemo
  const buildCascaderOptions = (list, parentId = null) =>
    list
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        label: item.name,
        value: item.id,
        children: buildCascaderOptions(list, item.id),
      }))
      .filter(
        (item) =>
          item.children.length > 0 ||
          list.filter((child) => child.parentId === item.value).length === 0
      );

  // Tối ưu danh sách tùy chọn danh mục bằng useMemo
  const cascaderOptions = useMemo(() => buildCascaderOptions(categories), [categories]);

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [pagination, searchParams]);

  // Lấy danh sách sản phẩm từ API
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {
        page: pagination.current - 1,
        size: pagination.pageSize,
        sort: 'id,asc',
        searchValue: searchParams.searchValue || undefined,
        categoryId: searchParams.categoryId || undefined,
        minPrice: searchParams.minPrice || undefined,
        maxPrice: searchParams.maxPrice || undefined,
        minStock: searchParams.minStock || undefined,
        maxStock: searchParams.maxStock || undefined,
      };

      const res = await productService.searchProducts(params);
      if (res?.data && Array.isArray(res.data.data)) {
        setProducts(res.data.data);
        setTotal(res.data.totalElements);
      } else {
        throw new Error('Dữ liệu sản phẩm không hợp lệ.');
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Lỗi khi tải danh sách sản phẩm.';
      message.error(errorMessage);
      setProducts([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  // Lấy danh sách danh mục từ API
  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAllCategories();
      if (Array.isArray(data)) {
        setCategories(data);
      } else {
        setCategories([]);
        message.error('Dữ liệu danh mục không hợp lệ.');
      }
    } catch (err) {
      message.error('Không thể tải danh mục.');
      setCategories([]);
    }
  };

  // Tìm đường dẫn danh mục cho sản phẩm
  const findCategoryPath = (categoryId, allCategories) => {
    const path = [];
    let currentId = categoryId;

    while (currentId) {
      const category = allCategories.find((cat) => cat.id === currentId);
      if (!category) break;
      path.unshift(category.id);
      currentId = category.parentId;
    }

    return path.length > 0 ? path : [];
  };

  // Mở modal tạo sản phẩm mới
  const openCreateModal = () => {
    form.resetFields();
    setFileList([]);
    setImagesToDelete([]);
    setSizes([{ size: '', stockQuantity: 0 }]);
    setIsEditMode(false);
    setEditingProduct(null);
    setModalVisible(true);
  };

  // Mở modal chỉnh sửa sản phẩm
  const openEditModal = (product) => {
    setIsEditMode(true);
    setEditingProduct(product);

    const categoryPath = findCategoryPath(product.categoryId, categories);

    form.setFieldsValue({
      name: product.name,
      description: product.description,
      price: product.price,
      categoryId: categoryPath.length > 0 ? categoryPath : undefined,
    });

    if (product.images && Array.isArray(product.images)) {
      const initialFileList = product.images.map((img, index) => ({
        uid: img.id || `-${index}`,
        name: `image-${index}.jpg`,
        status: 'done',
        url: img.imageUrl,
        imageId: img.imageId,
      }));
      setFileList(initialFileList);
    } else {
      setFileList([]);
    }

    setSizes(
      product.sizes?.map((s) => ({
        size: s.size,
        stockQuantity: s.stockQuantity,
      })) || [{ size: '', stockQuantity: 0 }]
    );

    setImagesToDelete([]);
    setModalVisible(true);
  };

  // Xử lý gửi form (tạo hoặc cập nhật sản phẩm)
  const handleSubmit = async (values) => {
    setUploading(true);
    try {
      // Kiểm tra kích thước hợp lệ
      if (sizes.length === 0 || sizes.some((s) => !s.size.trim() || s.stockQuantity < 0)) {
        message.error('Vui lòng điền đầy đủ thông tin kích thước hợp lệ.');
        setUploading(false);
        return;
      }

      // Kiểm tra kích thước trùng lặp
      const uniqueSizes = new Set(sizes.map((s) => s.size.trim().toLowerCase()));
      if (uniqueSizes.size !== sizes.length) {
        message.error('Có kích thước bị trùng. Vui lòng kiểm tra lại.');
        setUploading(false);
        return;
      }

      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('description', values.description || '');
      formData.append('price', Number(values.price));

      const totalStock = sizes.reduce((sum, item) => sum + (item.stockQuantity || 0), 0);
      formData.append('stockQuantity', totalStock);

      sizes.forEach((s, index) => {
        formData.append(`sizes[${index}].size`, s.size);
        formData.append(`sizes[${index}].stockQuantity`, s.stockQuantity);
      });

      const selectedCategoryId = Array.isArray(values.categoryId)
        ? values.categoryId[values.categoryId.length - 1]
        : values.categoryId;
      formData.append('categoryId', selectedCategoryId);

      imagesToDelete.forEach((imageId) => {
        formData.append('imageIdsToDelete', imageId);
      });

      fileList.forEach((file) => {
        if (file.originFileObj) {
          formData.append('images', file.originFileObj);
        }
      });

      if (isEditMode && editingProduct) {
        await productService.updateProduct(editingProduct.id, formData);
        message.success('Cập nhật sản phẩm thành công.');
      } else {
        await productService.createProduct(formData);
        message.success('Tạo sản phẩm thành công.');
      }

      setModalVisible(false);
      fetchProducts();
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Lỗi khi lưu sản phẩm.';
      message.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  // Xóa sản phẩm
  const handleDelete = async (id) => {
    try {
      await productService.deleteProduct(id);
      message.success('Đã xóa sản phẩm.');
      fetchProducts();
    } catch (err) {
      message.error(err.response?.data?.message || err.message || 'Không thể xóa sản phẩm.');
    }
  };

  // Xóa ảnh khỏi danh sách
  const handleDeleteImage = (image) => {
    const newFileList = fileList.filter((file) => file.uid !== image.uid);
    setFileList(newFileList);

    if (image.imageId) {
      setImagesToDelete((prev) => [...prev, image.imageId]);
    }
  };

  // Xử lý tìm kiếm với debounce
  const handleSearchChange = debounce((values) => {
    setSearchParams({
      searchValue: values.searchValue || '',
      categoryId: Array.isArray(values.categoryId) ? values.categoryId[values.categoryId.length - 1] : null,
      minPrice: values.minPrice || null,
      maxPrice: values.maxPrice || null,
      minStock: values.minStock || null,
      maxStock: values.maxStock || null,
    });
    setPagination({ ...pagination, current: 1 });
  }, 500);

  // Xóa bộ lọc tìm kiếm
  const handleResetSearch = () => {
    searchForm.resetFields();
    setSearchParams({
      searchValue: '',
      categoryId: null,
      minPrice: null,
      maxPrice: null,
      minStock: null,
      maxStock: null,
    });
    setPagination({ ...pagination, current: 1 });
    fetchProducts();
  };

  // Hiển thị modal xem trước ảnh
  const showImagePreview = (images) => {
    Modal.info({
      title: 'Xem ảnh sản phẩm',
      content: (
        <Carousel>
          {images.map((img, i) => (
            <div key={i}>
              <img src={img.imageUrl} alt={`Ảnh sản phẩm ${i + 1}`} style={{ width: '100%' }} />
            </div>
          ))}
        </Carousel>
      ),
      width: 600,
    });
  };

  // Cấu hình cột bảng
  const columns = [
    { title: 'Tên', dataIndex: 'name' },
    { title: 'Mô tả', dataIndex: 'description' },
    { title: 'Giá', dataIndex: 'price', render: (v) => `${v?.toLocaleString() || 0} đ` },
    { title: 'Tồn kho', dataIndex: 'stockQuantity' },
    {
      title: 'Kích thước',
      dataIndex: 'sizes',
      render: (sizes) =>
        sizes?.length > 0
          ? sizes.map((s) => `${s.size} (${s.stockQuantity})`).join(', ')
          : '—',
    },
    {
      title: 'Ảnh',
      dataIndex: 'images',
      render: (images) =>
        images?.length > 0 ? (
          <Space>
            {images.slice(0, 3).map((img, i) => (
              <img
                key={i}
                src={img.imageUrl}
                alt={`Ảnh sản phẩm ${i + 1}`}
                width={40}
                height={40}
                style={{ objectFit: 'cover', cursor: 'pointer' }}
                onClick={() => showImagePreview(images)}
              />
            ))}
            {images.length > 3 && <span>+{images.length - 3}</span>}
          </Space>
        ) : '—',
    },
    {
      title: 'Thao tác',
      render: (_, record) => (
        <Space>
          <Button onClick={() => openEditModal(record)}>Sửa</Button>
          <Popconfirm title="Xác nhận xóa sản phẩm?" onConfirm={() => handleDelete(record.id)}>
            <Button danger>Xóa</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  // Cấu hình upload ảnh
  const uploadProps = {
    listType: 'picture-card',
    fileList,
    onChange: ({ fileList: newFileList }) => setFileList(newFileList),
    beforeUpload: (file) => {
      const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png';
      const isLt2M = file.size / 1024 / 1024 < 2; // Giới hạn 2MB
      if (!isJpgOrPng) {
        message.error('Chỉ cho phép tải lên file JPG hoặc PNG!');
        return Upload.LIST_IGNORE;
      }
      if (!isLt2M) {
        message.error('Ảnh phải nhỏ hơn 2MB!');
        return Upload.LIST_IGNORE;
      }
      return false; // Ngăn upload tự động
    },
    onRemove: (file) => {
      handleDeleteImage(file);
      return true;
    },
    multiple: true,
  };

  return (
    <div>
      <h2>Quản lý sản phẩm</h2>

      {/* Form tìm kiếm */}
      <Form
        form={searchForm}
        layout="vertical"
        onValuesChange={(_, values) => handleSearchChange(values)}
        onFinish={handleSearchChange}
        style={{ marginBottom: 16 }}
      >
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="searchValue" label="Tìm kiếm (tên/mô tả)">
              <Input placeholder="Nhập tên hoặc mô tả sản phẩm" allowClear />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item name="categoryId" label="Danh mục">
              <Cascader
                options={cascaderOptions}
                placeholder="Chọn danh mục"
                changeOnSelect
                allowClear
                style={{ width: '100%' }}
                displayRender={(labels, selectedOptions) =>
                  selectedOptions
                    ?.filter((opt) => opt && opt.label)
                    .map((opt) => opt.label)
                    .join(' / ') || labels.join(' / ')
                }
              />
            </Form.Item>
          </Col>
          <Col span={8}>
            <Form.Item label="Khoảng giá (VNĐ)">
              <Space>
                <Form.Item name="minPrice" noStyle>
                  <InputNumber
                    min={0}
                    placeholder="Giá tối thiểu"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value.replace(/,/g, '')}
                    step={1000}
                    style={{ width: 120 }}
                  />
                </Form.Item>
                <span>-</span>
                <Form.Item name="maxPrice" noStyle>
                  <InputNumber
                    min={0}
                    placeholder="Giá tối đa"
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value.replace(/,/g, '')}
                    step={1000}
                    style={{ width: 120 }}
                  />
                </Form.Item>
              </Space>
            </Form.Item>
          </Col>
        </Row>
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item label="Tồn kho">
              <Space>
                <Form.Item name="minStock" noStyle>
                  <InputNumber min={0} placeholder="Tồn kho tối thiểu" style={{ width: 120 }} />
                </Form.Item>
                <span>-</span>
                <Form.Item name="maxStock" noStyle>
                  <InputNumber min={0} placeholder="Tồn kho tối đa" style={{ width: 120 }} />
                </Form.Item>
              </Space>
            </Form.Item>
          </Col>
          <Col span={16}>
            <Form.Item label=" ">
              <Space>
                <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                  Tìm kiếm
                </Button>
                <Button onClick={handleResetSearch}>Xóa bộ lọc</Button>
              </Space>
            </Form.Item>
          </Col>
        </Row>
      </Form>

      {/* Nút thêm sản phẩm */}
      <Button
        type="primary"
        icon={<PlusOutlined />}
        onClick={openCreateModal}
        style={{ marginBottom: 16 }}
      >
        Thêm sản phẩm
      </Button>

      {/* Bảng danh sách sản phẩm */}
      <Table
        rowKey="id"
        dataSource={products}
        columns={columns}
        loading={loading}
        pagination={{
          current: pagination.current,
          pageSize: pagination.pageSize,
          total: total,
          showSizeChanger: true,
          showTotal: (total, range) => `${range[0]}-${range[1]} trên ${total} sản phẩm`,
        }}
        onChange={(p) => setPagination({ current: p.current, pageSize: p.pageSize })}
      />

      {/* Modal thêm/sửa sản phẩm */}
      <Modal
        title={isEditMode ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        confirmLoading={uploading}
        destroyOnClose={true}
      >
        <Spin spinning={uploading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            key={isEditMode ? editingProduct?.id : 'create'}
          >
            <Form.Item
              name="name"
              label="Tên sản phẩm"
              rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
            >
              <Input placeholder="Nhập tên sản phẩm" />
            </Form.Item>
            <Form.Item name="description" label="Mô tả">
              <Input.TextArea placeholder="Nhập mô tả sản phẩm" />
            </Form.Item>
            <Form.Item
              name="price"
              label="Giá (VNĐ)"
              rules={[{ required: true, message: 'Vui lòng nhập giá sản phẩm!' }]}
            >
              <InputNumber
                min={0}
                style={{ width: '100%' }}
                formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                parser={(value) => value.replace(/,/g, '')}
                step={1000}
                placeholder="Nhập giá sản phẩm"
              />
            </Form.Item>
            <Form.Item
              name="categoryId"
              label="Danh mục"
              rules={[{ required: true, message: 'Vui lòng chọn danh mục!' }]}
            >
              <Cascader
                options={cascaderOptions}
                placeholder="Chọn danh mục"
                changeOnSelect
                style={{ width: '100%' }}
                displayRender={(labels, selectedOptions) =>
                  selectedOptions
                    ?.filter((opt) => opt && opt.label)
                    .map((opt) => opt.label)
                    .join(' / ') || labels.join(' / ')
                }
              />
            </Form.Item>
            <Form.Item label="Kích thước & Tồn kho">
              {sizes.map((item, index) => (
                <Space key={index} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
                  <Input
                    placeholder="Size (VD: S, M, 38...)"
                    value={item.size}
                    onChange={(e) => {
                      const newSizes = [...sizes];
                      newSizes[index].size = e.target.value;
                      setSizes(newSizes);
                    }}
                    aria-label={`Kích thước ${index + 1}`}
                  />
                  <InputNumber
                    placeholder="Tồn kho"
                    min={0}
                    value={item.stockQuantity}
                    onChange={(value) => {
                      const newSizes = [...sizes];
                      newSizes[index].stockQuantity = value || 0;
                      setSizes(newSizes);
                    }}
                    aria-label={`Tồn kho cho kích thước ${index + 1}`}
                  />
                  <Button
                    danger
                    onClick={() => {
                      const newSizes = sizes.filter((_, i) => i !== index);
                      setSizes(newSizes);
                    }}
                    icon={<DeleteOutlined />}
                    aria-label={`Xóa kích thước ${index + 1}`}
                  />
                </Space>
              ))}
              <Button
                type="dashed"
                onClick={() => setSizes([...sizes, { size: '', stockQuantity: 0 }])}
                block
                icon={<PlusOutlined />}
                style={{ marginTop: 8 }}
              >
                Thêm kích thước
              </Button>
            </Form.Item>
            <Form.Item label="Ảnh">
              <Upload {...uploadProps}>
                {fileList.length < 8 && (
                  <div>
                    <PlusOutlined />
                    <div style={{ marginTop: 8 }}>Tải ảnh lên</div>
                  </div>
                )}
              </Upload>
            </Form.Item>
          </Form>
        </Spin>
      </Modal>
    </div>
  );
};

export default AdminProductListPage;