import React, { useEffect, useState, useMemo, useCallback } from 'react';
import {
  Card,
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
  Select,
  message,
  Spin,
  Row,
  Col,
  Typography,
  Collapse,
  Divider,
  Badge,
  Tooltip,
  Tag,
  Descriptions,
  Alert,
  Image,
} from 'antd';
import { PlusOutlined, DeleteOutlined, SearchOutlined, ReloadOutlined, ClearOutlined, EyeOutlined, EditOutlined, InfoCircleOutlined, ImportOutlined, FileExcelOutlined } from '@ant-design/icons';
import { debounce } from 'lodash';
import productService from '../../api/productService';
import categoryService from '../../api/categoryService';
import brandService from '../../api/brandService';

const { Title } = Typography;
const { Panel } = Collapse;
const { Option } = Select;

const AdminProductListPage = () => {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [loading, setLoading] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [fileList, setFileList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [imagesToDelete, setImagesToDelete] = useState([]);
  const [sizes, setSizes] = useState([{ size: '', stockQuantity: 0 }]);
  const [selectedBrand, setSelectedBrand] = useState(null);

  const { Text } = Typography;

  // States for import Excel
  const [isImportModalVisible, setIsImportModalVisible] = useState(false);
  const [importError, setImportError] = useState("");
  const [importFileList, setImportFileList] = useState([]);
  const [importUploading, setImportUploading] = useState(false);

  // 👈 UPDATED: Add productId to search parameters
  const [searchParams, setSearchParams] = useState({
    searchValue: '',
    productId: null, // 👈 Added: Search by ID
    categoryId: null,
    brandId: null,
    minPrice: null,
    maxPrice: null,
    minCostPrice: null,
    maxCostPrice: null,
    minStock: null,
    maxStock: null,
  });

  // Định nghĩa buildCascaderOptions
  const buildCascaderOptions = useCallback((list, parentId = null) =>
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
      )
  , []);

  // Tối ưu danh sách tùy chọn danh mục bằng useMemo
  const cascaderOptions = useMemo(() => buildCascaderOptions(categories), [categories]);

  useEffect(() => {
    fetchCategories();
    fetchBrands();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [pagination, searchParams]);

  // Lấy danh sách sản phẩm từ API
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      // 👈 UPDATED: Include productId in API params
      const params = {
        page: pagination.current - 1,
        size: pagination.pageSize,
        sort: 'id,asc',
        searchValue: searchParams.searchValue || undefined,
        productId: searchParams.productId || undefined, // 👈 Added
        categoryId: searchParams.categoryId || undefined,
        brandId: searchParams.brandId || undefined,
        minPrice: searchParams.minPrice || undefined,
        maxPrice: searchParams.maxPrice || undefined,
        minCostPrice: searchParams.minCostPrice || undefined,
        maxCostPrice: searchParams.maxCostPrice || undefined,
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
  }, [pagination, searchParams]);

  // Lấy danh sách danh mục từ API
  const fetchCategories = useCallback(async () => {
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
  }, []);

  const fetchBrands = useCallback(async () => {
    try {
      const res = await brandService.getAllBrandsNoPaging();
      if (res && Array.isArray(res)) {
        setBrands(res);
      } else {
        setBrands([]);
      }
    } catch (err) {
      console.error('Fetch brands error:', err);
      setBrands([]);
    }
  }, []);

  // Tìm đường dẫn danh mục cho sản phẩm
  const findCategoryPath = useCallback((categoryId, allCategories) => {
    const path = [];
    let currentId = categoryId;

    while (currentId) {
      const category = allCategories.find((cat) => cat.id === currentId);
      if (!category) break;
      path.unshift(category.id);
      currentId = category.parentId;
    }

    return path.length > 0 ? path : [];
  }, []);

  // Mở modal tạo sản phẩm mới
  const openCreateModal = useCallback(() => {
    form.resetFields();
    setFileList([]);
    setImagesToDelete([]);
    setSizes([{ size: '', stockQuantity: 0 }]);
    setSelectedBrand(null);
    setIsEditMode(false);
    setEditingProduct(null);
    setModalVisible(true);
  }, [form]);

  // Mở modal chỉnh sửa sản phẩm
  const openEditModal = useCallback((product) => {
    setIsEditMode(true);
    setEditingProduct(product);

    const categoryPath = findCategoryPath(product.categoryId, categories);

    form.setFieldsValue({
      name: product.name,
      description: product.description,
      price: product.price,
      costPrice: product.costPrice,
      categoryId: categoryPath.length > 0 ? categoryPath : undefined,
      brandId: product.brandId,
    });

    // Set selected brand for preview
    if (product.brandId) {
      const brand = brands.find(b => b.id === product.brandId);
      setSelectedBrand(brand || null);
    }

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
  }, [form, categories, findCategoryPath, brands]);

  // Handle brand change to update preview
  const handleBrandChange = useCallback((value, option) => {
    if (value) {
      const brand = brands.find(b => b.id === value);
      setSelectedBrand(brand || null);
    } else {
      setSelectedBrand(null);
    }
  }, [brands]);

  // Xử lý gửi form (tạo hoặc cập nhật sản phẩm)
  const handleSubmit = useCallback(async (values) => {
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
      formData.append('costPrice', Number(values.costPrice));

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

      // Append brandId
      if (values.brandId) {
        formData.append('brandId', values.brandId);
      }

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
  }, [sizes, fileList, imagesToDelete, isEditMode, editingProduct, fetchProducts]);

  // Xóa sản phẩm
  const handleDelete = useCallback(async (id) => {
    try {
      await productService.deleteProduct(id);
      message.success('Đã xóa sản phẩm.');
      fetchProducts();
    } catch (err) {
      message.error(err.response?.data?.message || err.message || 'Không thể xóa sản phẩm.');
    }
  }, [fetchProducts]);

  // Xóa ảnh khỏi danh sách
  const handleDeleteImage = useCallback((image) => {
    const newFileList = fileList.filter((file) => file.uid !== image.uid);
    setFileList(newFileList);

    if (image.imageId) {
      setImagesToDelete((prev) => [...prev, image.imageId]);
    }
  }, [fileList]);

  // 👈 UPDATED: Include productId in search parameters
  const handleSearchChange = useCallback(
    debounce((values) => {
      setSearchParams({
        searchValue: values.searchValue || '',
        productId: values.productId || null, // 👈 Added
        categoryId: Array.isArray(values.categoryId) ? values.categoryId[values.categoryId.length - 1] : null,
        brandId: values.brandId || null,
        minPrice: values.minPrice || null,
        maxPrice: values.maxPrice || null,
        minCostPrice: values.minCostPrice || null,
        maxCostPrice: values.maxCostPrice || null,
        minStock: values.minStock || null,
        maxStock: values.maxStock || null,
      });
      setPagination({ ...pagination, current: 1 });
    }, 500),
    [pagination]
  );

  // 👈 UPDATED: Reset productId in search parameters
  const handleResetSearch = useCallback(() => {
    searchForm.resetFields();
    setSearchParams({
      searchValue: '',
      productId: null, // 👈 Added
      categoryId: null,
      brandId: null,
      minPrice: null,
      maxPrice: null,
      minCostPrice: null,
      maxCostPrice: null,
      minStock: null,
      maxStock: null,
    });
    setPagination({ ...pagination, current: 1 });
    fetchProducts();
  }, [searchForm, pagination, fetchProducts]);

  // Hiển thị modal xem trước ảnh
  const showImagePreview = useCallback((images) => {
    Modal.info({
      title: 'Xem ảnh sản phẩm',
      content: (
        <div style={{ textAlign: 'center' }}>
          {images.map((img, i) => (
            <img
              key={i}
              src={img.imageUrl}
              alt={`Ảnh sản phẩm ${i + 1}`}
              style={{ width: '100%', maxWidth: '400px', margin: '8px auto', display: 'block', borderRadius: '8px' }}
            />
          ))}
        </div>
      ),
      width: 500,
      okText: 'Đóng',
    });
  }, []);

  // Custom request for Excel import
  const customImportRequest = useCallback(async ({ file, onSuccess, onError }) => {
    setImportUploading(true);
    try {
      console.log('Uploading Excel file:', file.name, file.size);
      const res = await productService.importProductsFromExcel(file);
      message.success(`Import thành công ${res?.length || 0} sản phẩm.`);
      setImportError("");
      setIsImportModalVisible(false);
      setImportFileList([]);
      fetchProducts();
      onSuccess();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || "Import thất bại";
      setImportError(errorMsg);
      console.error("Import error:", err);
      onError(err);
    } finally {
      setImportUploading(false);
    }
  }, [fetchProducts]);

  // Import upload props
  const importUploadProps = {
    name: "file",
    multiple: false,
    accept: ".xlsx,.xls",
    customRequest: customImportRequest,
    maxCount: 1,
    showUploadList: {
      showDownloadIcon: true,
      showRemoveIcon: true,
    },
    fileList: importFileList,
    onRemove: (file) => {
      setImportFileList((prev) => prev.filter((f) => f.uid !== file.uid));
      return true;
    },
    beforeUpload: (file) => {
      const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || 
                      file.type === 'application/vnd.ms-excel';
      const isLt10M = file.size / 1024 / 1024 < 10;
      if (!isExcel) {
        message.error('Chỉ hỗ trợ file .xlsx hoặc .xls!');
        return Upload.LIST_IGNORE;
      }
      if (!isLt10M) {
        message.error('File phải nhỏ hơn 10MB!');
        return Upload.LIST_IGNORE;
      }
      return true;
    },
    onChange: ({ fileList: newFileList }) => {
      setImportFileList(newFileList);
    },
  };

  // Show import modal
  const showImportModal = () => {
    setImportError("");
    setImportFileList([]);
    setIsImportModalVisible(true);
  };

  // 👈 UPDATED: Add ID column to table
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 80,
      align: 'center',
      sorter: (a, b) => a.id - b.id,
      render: (id) => <Tag color="blue">#{id}</Tag>,
    },
    {
      title: 'Tên',
      dataIndex: 'name',
      ellipsis: true,
      width: 200,
      render: (text) => <Tooltip title={text}><span>{text}</span></Tooltip>,
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      ellipsis: true,
      width: 150,
      render: (text) => <Tooltip title={text}><span>{text || '—'}</span></Tooltip>,
    },
    {
      title: 'Thương hiệu',
      dataIndex: 'brandName',
      width: 150,
      render: (brandName, record) => (
        <Space>
          {record.brandLogoUrl && (
            <Image
              src={record.brandLogoUrl}
              width={24}
              height={24}
              preview={false}
              fallback="https://via.placeholder.com/24x24?text=?"
              style={{ borderRadius: '4px' }}
            />
          )}
          {brandName ? <Tag color="blue">{brandName}</Tag> : <span style={{ color: '#ccc' }}>--</span>}
        </Space>
      ),
    },
    {
      title: 'Giá bán',
      dataIndex: 'price',
      width: 100,
      align: 'right',
      render: (v) => <Badge status="success" text={`${v?.toLocaleString() || 0} đ`} />,
    },
    {
      title: 'Giá nhập',
      dataIndex: 'costPrice',
      width: 100,
      align: 'right',
      render: (v) => <Badge status="warning" text={`${v?.toLocaleString() || 0} đ`} />,
    },
    {
      title: 'Tồn kho',
      dataIndex: 'stockQuantity',
      width: 80,
      align: 'center',
      render: (v) => <Badge status={v > 0 ? 'success' : 'error'} text={v || 0} />,
    },
    {
      title: 'Kích thước',
      dataIndex: 'sizes',
      width: 150,
      render: (sizes) =>
        sizes?.length > 0
          ? sizes.map((s) => (
              <Tag key={s.size} color="blue">
                {s.size} ({s.stockQuantity})
              </Tag>
            ))
          : '—',
    },
    {
      title: 'Ảnh',
      dataIndex: 'images',
      width: 120,
      render: (images) =>
        images?.length > 0 ? (
          <Space size="small">
            {images.slice(0, 3).map((img, i) => (
              <img
                key={i}
                src={img.imageUrl}
                alt={`Ảnh ${i + 1}`}
                width={30}
                height={30}
                style={{ objectFit: 'cover', cursor: 'pointer', borderRadius: '4px' }}
                onClick={() => showImagePreview(images)}
              />
            ))}
            {images.length > 3 && <Tooltip title={`+${images.length - 3} ảnh`}><Badge count={images.length - 3} size="small" /></Tooltip>}
          </Space>
        ) : (
          <span style={{ color: '#ccc' }}>—</span>
        ),
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Sửa">
            <Button
              type="link"
              icon={<EditOutlined />}
              onClick={() => openEditModal(record)}
              size="small"
            />
          </Tooltip>
          <Popconfirm
            title="Xác nhận xóa sản phẩm?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Tooltip title="Xóa">
              <Button type="link" danger icon={<DeleteOutlined />} size="small" />
            </Tooltip>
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
      const isValidType =
        file.type === 'image/jpeg' ||
        file.type === 'image/png' ||
        file.type === 'image/webp';

      const isLt2M = file.size / 1024 / 1024 < 2;

      if (!isValidType) {
        message.error('Chỉ cho phép tải lên file JPG, PNG hoặc WEBP!');
        return Upload.LIST_IGNORE;
      }
      if (!isLt2M) {
        message.error('Ảnh phải nhỏ hơn 2MB!');
        return Upload.LIST_IGNORE;
      }
      return false;
    },

    onRemove: handleDeleteImage,
    multiple: true,
    maxCount: 8,
  };

  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
      <Row gutter={24}>
        <Col span={24}>
          <Card
            title={
              <Space>
                <Title level={3} style={{ margin: 0, color: '#1890ff' }}>
                  📦 Quản lý sản phẩm
                </Title>
                <Badge count={total} style={{ backgroundColor: '#52c41a' }} />
              </Space>
            }
            extra={
              <Space>
                <Button
                  type="primary"
                  icon={<PlusOutlined />}
                  onClick={openCreateModal}
                  size="small"
                >
                  Thêm sản phẩm
                </Button>
                <Button
                  icon={<ImportOutlined />}
                  onClick={showImportModal}
                  size="small"
                >
                  Import Excel
                </Button>
                <Button
                  icon={<ReloadOutlined />}
                  onClick={fetchProducts}
                  loading={loading}
                  size="small"
                >
                  Làm mới
                </Button>
              </Space>
            }
            bordered={false}
            style={{ borderRadius: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
          >
            {/* Form tìm kiếm - Collapsible */}
            <Collapse ghost defaultActiveKey={['search']} style={{ marginBottom: 16 }}>
              <Panel header={<Space><SearchOutlined /> <span>Tìm kiếm & Lọc</span></Space>} key="search">
                <Form
                  form={searchForm}
                  layout="vertical"
                  onValuesChange={(_, values) => handleSearchChange(values)}
                  onFinish={handleSearchChange}
                >
                  <Row gutter={16}>
                    {/* 👈 ADDED: Product ID search field */}
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="productId" label="ID sản phẩm">
                        <InputNumber
                          min={1}
                          placeholder="Nhập ID sản phẩm"
                          style={{ width: '100%' }}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="searchValue" label="Tìm kiếm">
                        <Input placeholder="Tên hoặc mô tả sản phẩm" allowClear prefix={<SearchOutlined />} />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="categoryId" label="Danh mục">
                        <Cascader
                          options={cascaderOptions}
                          placeholder="Chọn danh mục"
                          changeOnSelect
                          allowClear
                          style={{ width: '100%' }}
                          displayRender={(labels) => labels.join(' / ')}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item name="brandId" label="Thương hiệu">
                        <Select
                          placeholder="Chọn thương hiệu"
                          allowClear
                          showSearch
                          filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                          style={{ width: '100%' }}
                        >
                          {brands.map((brand) => (
                            <Option key={brand.id} value={brand.id} label={brand.name}>
                              <Space size="small">
                                {brand.logoUrl && (
                                  <Image
                                    src={brand.logoUrl}
                                    width={16}
                                    height={16}
                                    preview={false}
                                    fallback="https://via.placeholder.com/16x16?text=?"
                                    style={{ borderRadius: '2px' }}
                                  />
                                )}
                                <span>{brand.name}</span>
                              </Space>
                            </Option>
                          ))}
                        </Select>
                      </Form.Item>
                    </Col>
                  </Row>
                  <Row gutter={16}>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item label="Khoảng giá bán (VNĐ)">
                        <Space.Compact block>
                          <Form.Item name="minPrice" noStyle>
                            <InputNumber
                              min={0}
                              placeholder="Từ"
                              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value) => value.replace(/,/g, '')}
                              style={{ width: '50%' }}
                            />
                          </Form.Item>
                          <Form.Item name="maxPrice" noStyle>
                            <InputNumber
                              min={0}
                              placeholder="Đến"
                              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value) => value.replace(/,/g, '')}
                              style={{ width: '50%' }}
                            />
                          </Form.Item>
                        </Space.Compact>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item label="Khoảng giá nhập (VNĐ)">
                        <Space.Compact block>
                          <Form.Item name="minCostPrice" noStyle>
                            <InputNumber
                              min={0}
                              placeholder="Từ"
                              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value) => value.replace(/,/g, '')}
                              style={{ width: '50%' }}
                            />
                          </Form.Item>
                          <Form.Item name="maxCostPrice" noStyle>
                            <InputNumber
                              min={0}
                              placeholder="Đến"
                              formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                              parser={(value) => value.replace(/,/g, '')}
                              style={{ width: '50%' }}
                            />
                          </Form.Item>
                        </Space.Compact>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item label="Tồn kho">
                        <Space.Compact block>
                          <Form.Item name="minStock" noStyle>
                            <InputNumber min={0} placeholder="Từ" style={{ width: '50%' }} />
                          </Form.Item>
                          <Form.Item name="maxStock" noStyle>
                            <InputNumber min={0} placeholder="Đến" style={{ width: '50%' }} />
                          </Form.Item>
                        </Space.Compact>
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12} lg={6}>
                      <Form.Item label="&nbsp;">
                        <Space>
                          <Button type="primary" htmlType="submit" icon={<SearchOutlined />}>
                            Tìm kiếm
                          </Button>
                          <Button onClick={handleResetSearch} icon={<ClearOutlined />}>
                            Xóa bộ lọc
                          </Button>
                        </Space>
                      </Form.Item>
                    </Col>
                  </Row>
                </Form>
              </Panel>
            </Collapse>

            {/* Bảng danh sách sản phẩm */}
            <Divider />
            <Spin spinning={loading}>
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
                  showQuickJumper: true,
                  showTotal: (total, range) => `${range[0]}-${range[1]} trên ${total} sản phẩm`,
                  position: ['bottomCenter'],
                }}
                onChange={(p) => setPagination({ current: p.current, pageSize: p.pageSize })}
                scroll={{ x: 1100, y: 500 }} // 👈 Increased width for ID column
                bordered
                size="small"
                style={{ borderRadius: 8 }}
              />
            </Spin>
          </Card>
        </Col>
      </Row>

      {/* Import Excel Modal */}
      <Modal
        title={
          <Space>
            <FileExcelOutlined style={{ fontSize: 20, color: "#52c41a" }} />
            <Title level={5} style={{ margin: 0 }}>Import sản phẩm từ Excel</Title>
          </Space>
        }
        open={isImportModalVisible}
        onCancel={() => {
          setIsImportModalVisible(false);
          setImportError("");
          setImportFileList([]);
        }}
        footer={[
          <Button key="cancel" onClick={() => {
            setIsImportModalVisible(false);
            setImportFileList([]);
          }}>
            Hủy
          </Button>,
        ]}
        width={600}
      >
        <Alert
          message="Hướng dẫn"
          description={
            <Space direction="vertical" style={{ width: "100%" }}>
              <Text>Chỉ chấp nhận file .xlsx hoặc .xls, kích thước <Text strong>&lt; 10MB</Text>.</Text>
              <Text>Cột bắt buộc: Tên (A), Mô tả (B), Giá bán (C), Giá nhập (D), Danh mục (E), Kích thước (F, VD: S,M,L), Số lượng tồn kho (G, VD: 10,20,30), URLs ảnh (H, phân cách bằng dấu phẩy), Thương hiệu (I).</Text>
              <Text type="secondary">Sau khi import, hệ thống sẽ tự động upload ảnh từ URLs (parallel + fallback download nếu cần) và làm mới danh sách.</Text>
            </Space>
          }
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Spin spinning={importUploading}>
          <Upload.Dragger {...importUploadProps}>
            <Space direction="vertical" style={{ width: "100%", textAlign: "center" }}>
              <FileExcelOutlined style={{ fontSize: 48, color: "#52c41a" }} />
              <Title level={4}>Nhấp hoặc kéo thả file Excel vào đây</Title>
              <Text type="secondary">Hỗ trợ .xlsx, .xls</Text>
            </Space>
          </Upload.Dragger>
        </Spin>
        {importError && (
          <Alert
            message="Lỗi import"
            description={importError}
            type="error"
            showIcon
            style={{ marginTop: 16 }}
          />
        )}
      </Modal>

      {/* Modal thêm/sửa sản phẩm */}
      <Modal
        title={
          <Title level={5} style={{ margin: 0 }}>
            {isEditMode ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
          </Title>
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        confirmLoading={uploading}
        width={900}
        destroyOnClose={true}
        okText="Lưu"
        cancelText="Hủy"
        bodyStyle={{ padding: '24px' }}
      >
        <Spin spinning={uploading}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            key={isEditMode ? editingProduct?.id : 'create'}
          >
            {isEditMode && editingProduct && (
              <Row gutter={24}>
                <Col span={24}>
                  <Alert
                    message={`Đang chỉnh sửa sản phẩm #${editingProduct.id}`}
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                  />
                </Col>
              </Row>
            )}
            <Row gutter={24}>
              <Col span={24}>
                <Form.Item
                  name="name"
                  label="Tên sản phẩm"
                  rules={[{ required: true, message: 'Vui lòng nhập tên sản phẩm!' }]}
                >
                  <Input placeholder="Nhập tên sản phẩm" prefix={<EditOutlined />} />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="price"
                  label="Giá bán (VNĐ)"
                  rules={[{ required: true, message: 'Vui lòng nhập giá bán sản phẩm!' }]}
                >
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value.replace(/,/g, '')}
                    step={1000}
                    placeholder="Nhập giá bán sản phẩm"
                    prefix="₫"
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="costPrice"
                  label="Giá nhập (VNĐ)"
                  rules={[{ required: true, message: 'Vui lòng nhập giá nhập sản phẩm!' }]}
                >
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={(value) => value.replace(/,/g, '')}
                    step={1000}
                    placeholder="Nhập giá nhập sản phẩm"
                    prefix="₫"
                  />
                </Form.Item>
              </Col>
            </Row>
            <Row gutter={24}>
              <Col span={12}>
                <Form.Item
                  name="brandId"
                  label="Thương hiệu"
                  rules={[{ required: true, message: 'Vui lòng chọn thương hiệu!' }]}
                >
                  <Select
                    placeholder="Chọn thương hiệu"
                    allowClear
                    showSearch
                    onChange={handleBrandChange}
                    filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                    style={{ width: '100%' }}
                  >
                    {brands.map((brand) => (
                      <Option key={brand.id} value={brand.id} label={brand.name}>
                        <Space size="small">
                          {brand.logoUrl && (
                            <Image
                              src={brand.logoUrl}
                              width={16}
                              height={16}
                              preview={false}
                              fallback="https://via.placeholder.com/16x16?text=?"
                              style={{ borderRadius: '2px' }}
                            />
                          )}
                          <span>{brand.name}</span>
                        </Space>
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
                {selectedBrand && (
                  <div style={{ marginTop: 8, padding: 8, background: '#f5f5f5', borderRadius: 4 }}>
                    <Space>
                      {selectedBrand.logoUrl && (
                        <Image
                          src={selectedBrand.logoUrl}
                          width={24}
                          height={24}
                          preview={false}
                          fallback="https://via.placeholder.com/24x24?text=?"
                          style={{ borderRadius: '4px' }}
                        />
                      )}
                      <Tag color="blue">{selectedBrand.name}</Tag>
                    </Space>
                  </div>
                )}
              </Col>
              <Col span={12}>
                <Form.Item
                  name="categoryId"
                  label="Danh mục"
                  rules={[{ required: true, message: 'Vui lòng chọn danh mục!' }]}
                >
                  <Cascader
                    options={cascaderOptions}
                    placeholder="Chọn danh mục"
                    changeOnSelect
                    allowClear
                    style={{ width: '100%' }}
                    displayRender={(labels) => labels.join(' / ')}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="description" label="Mô tả">
              <Input.TextArea rows={3} placeholder="Nhập mô tả sản phẩm" />
            </Form.Item>
            <Form.Item label={
              <Space>
                <InfoCircleOutlined />
                <span>Kích thước & Tồn kho (VD: S - 10 cái, M - 20 cái)</span>
              </Space>
            }>
              <div style={{ 
                maxHeight: 200, 
                overflowY: 'auto', 
                border: '1px solid #d9d9d9', 
                padding: 12, 
                borderRadius: 6,
                background: '#fafafa'
              }}>
                <Descriptions bordered size="small" column={1}>
                  {sizes.map((item, index) => (
                    <Descriptions.Item key={index} label={`Kích thước ${index + 1}`}>
                      <Space>
                        <Input
                          placeholder="Size (VD: S, M, 38...)"
                          value={item.size}
                          onChange={(e) => {
                            const newSizes = [...sizes];
                            newSizes[index].size = e.target.value;
                            setSizes(newSizes);
                          }}
                          style={{ width: 80 }}
                        />
                        <span style={{ color: '#666' }}>-</span>
                        <InputNumber
                          placeholder="Số lượng"
                          min={0}
                          value={item.stockQuantity}
                          onChange={(value) => {
                            const newSizes = [...sizes];
                            newSizes[index].stockQuantity = value || 0;
                            setSizes(newSizes);
                          }}
                          style={{ width: 80 }}
                          formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                          parser={(value) => value.replace(/,/g, '')}
                        />
                        <span style={{ color: '#666' }}>cái</span>
                        <Button
                          danger
                          onClick={() => {
                            const newSizes = sizes.filter((_, i) => i !== index);
                            setSizes(newSizes);
                          }}
                          icon={<DeleteOutlined />}
                          size="small"
                          shape="circle"
                        />
                      </Space>
                    </Descriptions.Item>
                  ))}
                </Descriptions>
              </div>
              <Button
                type="dashed"
                onClick={() => setSizes([...sizes, { size: '', stockQuantity: 0 }])}
                block
                icon={<PlusOutlined />}
                style={{ marginTop: 12 }}
              >
                Thêm kích thước mới
              </Button>
              <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>
                <InfoCircleOutlined /> Tổng tồn kho: {sizes.reduce((sum, item) => sum + (item.stockQuantity || 0), 0)} cái
              </div>
            </Form.Item>
            <Form.Item label={
              <Space>
                <InfoCircleOutlined />
                <span>Ảnh sản phẩm (Tối đa 8 ảnh, JPG/PNG, &lt; 2MB)</span>
              </Space>
            }>
              <Upload {...uploadProps}>
                {fileList.length < 8 && (
                  <div style={{ textAlign: 'center' }}>
                    <PlusOutlined style={{ fontSize: 24, color: '#999' }} />
                    <div style={{ marginTop: 8, color: '#999' }}>Tải ảnh lên</div>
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