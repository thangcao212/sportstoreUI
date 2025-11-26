import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Card,
  Row,
  Col,
  Typography,
  Spin,
  message,
  TreeSelect,
  Space,
  Button,
  Input,
  Radio,
  Pagination,
  Divider,
  Badge,
  Tag,
  Collapse,
  Select,
  Slider,
  Image,
} from "antd";
import { SearchOutlined, FolderOutlined, FilterOutlined, SlidersOutlined, DeleteOutlined, TagOutlined } from "@ant-design/icons";
import productService from "../api/productService";
import categoryService from "../api/categoryService";
import brandService from "../api/brandService";
import { useNavigate, useLocation } from "react-router-dom";

const { Title, Text } = Typography;
const { Panel } = Collapse;
const { Option } = Select;

const ProductsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(8);
  const [totalElements, setTotalElements] = useState(0);
  const [priceRange, setPriceRange] = useState(null);
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);
  const [priceSliderValue, setPriceSliderValue] = useState([0, 2000000]);

  useEffect(() => {
    fetchCategories();
    fetchBrands();
    const params = new URLSearchParams(location.search);
    const search = params.get("search") || "";
    const categoryId = params.get("category") || null;
    const brandId = params.get("brand") || null;
    setSearchValue(search);
    setSelectedCategory(categoryId ? parseInt(categoryId) : null);
    setSelectedBrand(brandId ? parseInt(brandId) : null);
    setCurrentPage(1);
  }, [location.search]);

  useEffect(() => {
    fetchProducts();
  }, [currentPage, selectedCategory, selectedBrand, searchValue, priceRange, minPrice, maxPrice]);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data || []);
    } catch (error) {
      message.error("Không thể tải danh mục: " + error.message);
    }
  }, []);

  const fetchBrands = useCallback(async () => {
    try {
      const res = await brandService.getAllBrandsNoPaging();
      setBrands(res || []);
    } catch (error) {
      console.error("Không thể tải thương hiệu:", error);
      setBrands([]);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      let finalMinPrice = minPrice;
      let finalMaxPrice = maxPrice;

      if (priceRange) {
        const [min, max] = priceRange.split("-").map(Number);
        finalMinPrice = min;
        finalMaxPrice = max === Infinity ? null : max;
      }

      const params = {
        page: currentPage - 1,
        size: pageSize,
        sort: "id",
        direction: "ASC",
        searchValue: searchValue || undefined,
        categoryId: selectedCategory || undefined,
        brandId: selectedBrand || undefined,
        minPrice: finalMinPrice || undefined,
        maxPrice: finalMaxPrice || undefined,
      };
      const response = await productService.searchProducts(params);
      const pageData = response.data;
      setProducts(pageData.data || []);
      setTotalElements(pageData.totalElements || 0);
    } catch (error) {
      message.error("Không thể tải danh sách sản phẩm: " + error.message);
    } finally {
      setLoading(false);
    }
  }, [currentPage, pageSize, searchValue, selectedCategory, selectedBrand, priceRange, minPrice, maxPrice]);

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    setCurrentPage(1);
    const params = new URLSearchParams(location.search);
    if (value) {
      params.set('category', value);
    } else {
      params.delete('category');
    }
    navigate(`/products?${params.toString()}`);
  };

  const handleBrandChange = (value) => {
    setSelectedBrand(value);
    setCurrentPage(1);
    const params = new URLSearchParams(location.search);
    if (value) {
      params.set('brand', value);
    } else {
      params.delete('brand');
    }
    navigate(`/products?${params.toString()}`);
  };

  const handleResetCategory = () => {
    setSelectedCategory(null);
    setCurrentPage(1);
    const params = new URLSearchParams(location.search);
    params.delete('category');
    navigate(`/products?${params.toString()}`);
  };

  const handleResetBrand = () => {
    setSelectedBrand(null);
    setCurrentPage(1);
    const params = new URLSearchParams(location.search);
    params.delete('brand');
    navigate(`/products?${params.toString()}`);
  };

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchValue(value);
    setCurrentPage(1);
    const params = new URLSearchParams();
    if (value) {
      params.set('search', value);
    }
    if (selectedCategory) {
      params.set('category', selectedCategory);
    }
    if (selectedBrand) {
      params.set('brand', selectedBrand);
    }
    navigate(`/products?${params.toString()}`);
  };

  const handlePriceRangeChange = (value) => {
    setPriceRange(value);
    setMinPrice(null);
    setMaxPrice(null);
    if (value) {
      const [min, max] = value.split("-").map(Number);
      setPriceSliderValue([min, max === Infinity ? 2000000 : max]);
    } else {
      setPriceSliderValue([0, 2000000]);
    }
    setCurrentPage(1);
  };

  const handleCustomPriceFilter = () => {
    setPriceRange(null);
    setCurrentPage(1);
  };

  const handleResetPriceFilter = () => {
    setPriceRange(null);
    setMinPrice(null);
    setMaxPrice(null);
    setPriceSliderValue([0, 2000000]);
    setCurrentPage(1);
  };

  const onSliderChange = (value) => {
    setPriceSliderValue(value);
    setMinPrice(value[0]);
    setMaxPrice(value[1] === 2000000 ? null : value[1]);
    setPriceRange(null);
  };

  const buildTreeData = useCallback((list, parentId = null, level = 0) =>
    list
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        title: <span style={{ fontSize: '14px' }}>{`${'—'.repeat(level)} ${item.name}`}</span>,
        value: item.id,
        key: item.id,
        icon: <FolderOutlined style={{ color: '#E0CDB6', fontSize: 14 }} />,
        children: buildTreeData(list, item.id, level + 1),
      }))
      .filter(
        (item) =>
          item.children.length > 0 ||
          list.filter((child) => child.parentId === item.value).length === 0
      ), []);

  const treeData = useMemo(() => buildTreeData(categories), [categories]);

  const priceRanges = [
    { label: "Dưới 200k", value: "0-200000" },
    { label: "200k - 500k", value: "200000-500000" },
    { label: "500k - 1M", value: "500000-1000000" },
    { label: "Trên 1M", value: "1000000-Infinity" },
  ];

  const pageTitle = useMemo(() => {
    let title = 'Tất cả sản phẩm';
    if (selectedCategory) {
      const cat = categories.find(c => c.id === selectedCategory);
      title = cat ? `Sản phẩm - ${cat.name}` : title;
    }
    if (selectedBrand) {
      const brand = brands.find(b => b.id === selectedBrand);
      title += brand ? ` - ${brand.name}` : '';
    }
    return title;
  }, [selectedCategory, selectedBrand, categories, brands]);

  const getActiveFilters = () => {
    const filters = [];
    if (selectedCategory) {
      const cat = categories.find(c => c.id === selectedCategory);
      filters.push({ key: 'category', label: 'Danh mục', value: cat?.name || 'Unknown' });
    }
    if (selectedBrand) {
      const brand = brands.find(b => b.id === selectedBrand);
      filters.push({ key: 'brand', label: 'Thương hiệu', value: brand?.name || 'Unknown' });
    }
    if (priceRange) {
      const range = priceRanges.find(r => r.value === priceRange);
      filters.push({ key: 'price', label: 'Khoảng giá', value: range?.label });
    } else if (minPrice !== null || maxPrice !== null) {
      const minFormatted = minPrice !== null ? (minPrice / 1000).toFixed(0) + 'k' : '0k';
      const maxFormatted = maxPrice !== null ? (maxPrice / 1000).toFixed(0) + 'k' : '∞';
      filters.push({ key: 'customPrice', label: 'Giá tùy chỉnh', value: `${minFormatted} - ${maxFormatted}` });
    }
    if (searchValue) {
      filters.push({ key: 'search', label: 'Tìm kiếm', value: searchValue });
    }
    return filters;
  };

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setSelectedBrand(null);
    setPriceRange(null);
    setMinPrice(null);
    setMaxPrice(null);
    setPriceSliderValue([0, 2000000]);
    setSearchValue("");
    setCurrentPage(1);
    navigate('/products');
  };

  const activeFilters = getActiveFilters();

  return (
    <div style={{ background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)", minHeight: "100vh" }}>
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "24px 16px" }}>
        <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
          <Col span={24}>
            <Card 
              style={{ 
                borderRadius: 16, 
                boxShadow: "0 8px 32px rgba(0,0,0,0.1)", 
                border: "none",
                background: "rgba(255,255,255,0.9)",
                backdropFilter: "blur(10px)"
              }}
            >
              <Space align="center" size="middle" style={{ width: '100%', justifyContent: 'space-between' }}>
                <Space>
                  <Title level={2} style={{ margin: 0, color: '#1a1a1a', fontWeight: 700, background: "linear-gradient(45deg, #E0CDB6, #A8B5A2)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                    {pageTitle}
                  </Title>
                  <Badge count={activeFilters.length} style={{ backgroundColor: '#E0CDB6' }}>
                    <SlidersOutlined style={{ color: '#E0CDB6', fontSize: 20 }} />
                  </Badge>
                </Space>
                {/* <Input
                  placeholder="Tìm kiếm sản phẩm..."
                  value={searchValue}
                  onChange={handleSearchChange}
                  prefix={<SearchOutlined style={{ color: '#8c8c8c' }} />}
                  allowClear
                  size="large"
                  style={{ width: 300, borderRadius: 25, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }}
                /> */}
              </Space>
            </Card>
          </Col>
        </Row>

        {activeFilters.length > 0 && (
          <Row gutter={[8, 8]} style={{ marginBottom: 24 }}>
            <Col span={24}>
              <Card style={{ borderRadius: 12, boxShadow: "0 4px 16px rgba(0,0,0,0.08)", background: "rgba(255,255,255,0.9)" }}>
                <Space wrap size={[8, 0]}>
                  {activeFilters.map((filter, index) => (
                    <Tag
                      key={index}
                      closable
                      onClose={() => {
                        if (filter.key === 'category') handleResetCategory();
                        if (filter.key === 'brand') handleResetBrand();
                        if (filter.key === 'price' || filter.key === 'customPrice') handleResetPriceFilter();
                        if (filter.key === 'search') {
                          setSearchValue("");
                          const params = new URLSearchParams(location.search);
                          params.delete('search');
                          navigate(`/products?${params.toString()}`);
                        }
                      }}
                      style={{ 
                        background: '#E0CDB6', 
                        borderColor: '#E0CDB6', 
                        color: '#3D332A',
                        borderRadius: 16,
                        padding: '4px 12px',
                        fontWeight: 500,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.1)"
                      }}
                    >
                      {filter.label}: {filter.value}
                    </Tag>
                  ))}
                  <Button type="link" onClick={clearAllFilters} size="small" style={{ padding: '4px 8px' }}>
                    <DeleteOutlined /> Xóa tất cả
                  </Button>
                </Space>
              </Card>
            </Col>
          </Row>
        )}

        <Row gutter={[24, 24]}>
          <Col xs={24} md={6}>
            <Card
              title={
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space>
                    <FilterOutlined style={{ color: '#E0CDB6' }} />
                    <Text strong style={{ color: '#1a1a1a' }}>Bộ lọc</Text>
                  </Space>
                  {activeFilters.length > 0 && (
                    <Button type="link" size="small" onClick={clearAllFilters}>
                      Xóa tất cả
                    </Button>
                  )}
                </Space>
              }
              style={{ borderRadius: 16, boxShadow: '0 8px 32px rgba(0,0,0,0.1)', border: "none", background: "rgba(255,255,255,0.9)" }}
              bodyStyle={{ padding: 0 }}
            >
              <Collapse
                bordered={false}
                ghost
                defaultActiveKey={['1', '2', '3']}
                expandIconPosition="right"
                style={{ borderRadius: 0 }}
              >
                <Panel 
                  header={
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Text strong style={{ margin: 0, color: '#1a1a1a' }}>Danh mục</Text>
                      {selectedCategory && (
                        <Tag color="blue" style={{ fontSize: 12 }}>1 đã chọn</Tag>
                      )}
                    </Space>
                  } 
                  key="1" 
                  style={{ border: 'none', background: '#fafafa', marginBottom: 8, borderRadius: 8 }}
                >
                  <TreeSelect
                    treeData={treeData}
                    value={selectedCategory}
                    onChange={handleCategoryChange}
                    placeholder="Chọn danh mục..."
                    allowClear
                    showSearch
                    treeNodeFilterProp="title"
                    treeIcon={<FolderOutlined style={{ color: '#E0CDB6' }} />}
                    style={{ width: '100%', marginBottom: 12 }}
                    dropdownStyle={{ 
                      maxHeight: 300, 
                      overflow: 'auto',
                      borderRadius: 8,
                      border: '1px solid #d9d9d9'
                    }}
                    notFoundText={<Text>Không có danh mục</Text>}
                  />
                  <Button
                    block
                    onClick={handleResetCategory}
                    disabled={!selectedCategory}
                    size="small"
                    style={{ 
                      background: '#f5f5f5', 
                      borderColor: '#d9d9d9',
                      color: '#8c8c8c',
                      borderRadius: 6 
                    }}
                  >
                    Xóa bộ lọc danh mục
                  </Button>
                </Panel>

                <Panel 
                  header={
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Text strong style={{ margin: 0, color: '#1a1a1a' }}>
                        <TagOutlined style={{ marginRight: 4 }} /> Thương hiệu
                      </Text>
                      {selectedBrand && (
                        <Tag color="purple" style={{ fontSize: 12 }}>1 đã chọn</Tag>
                      )}
                    </Space>
                  } 
                  key="3" 
                  style={{ border: 'none', background: '#fafafa', borderRadius: 8 }}
                >
                  <Select
                    placeholder="Chọn thương hiệu..."
                    value={selectedBrand}
                    onChange={handleBrandChange}
                    allowClear
                    showSearch
                    filterOption={(input, option) => (option?.label ?? '').toLowerCase().includes(input.toLowerCase())}
                    style={{ width: '100%', marginBottom: 12 }}
                    dropdownStyle={{ borderRadius: 8, border: '1px solid #d9d9d9' }}
                  >
                    {brands.map((brand) => (
                      <Option key={brand.id} value={brand.id} label={brand.name}>
                        <Space size="small">
                          {brand.logoUrl && (
                            <Image
                              src={brand.logoUrl}
                              width={20}
                              height={20}
                              preview={false}
                              fallback="https://via.placeholder.com/20x20?text=?"
                              style={{ borderRadius: '3px' }}
                            />
                          )}
                          <span>{brand.name}</span>
                        </Space>
                      </Option>
                    ))}
                  </Select>
                  <Button
                    block
                    onClick={handleResetBrand}
                    disabled={!selectedBrand}
                    size="small"
                    style={{ 
                      background: '#f5f5f5', 
                      borderColor: '#d9d9d9',
                      color: '#8c8c8c',
                      borderRadius: 6 
                    }}
                  >
                    Xóa bộ lọc thương hiệu
                  </Button>
                </Panel>

                <Panel 
                  header={
                    <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                      <Text strong style={{ margin: 0, color: '#1a1a1a' }}>Khoảng giá</Text>
                      {(priceRange || (minPrice !== null || maxPrice !== null)) && (
                        <Tag color="green" style={{ fontSize: 12 }}>1 đã chọn</Tag>
                      )}
                    </Space>
                  } 
                  key="2" 
                  style={{ border: 'none', background: '#fafafa', borderRadius: 8 }}
                >
                  <Radio.Group
                    onChange={(e) => handlePriceRangeChange(e.target.value)}
                    value={priceRange}
                    style={{ width: '100%', marginBottom: 16 }}
                  >
                    <Space direction="vertical" style={{ width: '100%' }}>
                      {priceRanges.map((range) => (
                        <Radio 
                          key={range.value} 
                          value={range.value}
                          style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            padding: '8px 12px', 
                            borderRadius: 6, 
                            background: '#fff', 
                            marginBottom: 4,
                            border: '1px solid #e8e8e8',
                            transition: 'all 0.2s'
                          }}
                        >
                          <Space>
                            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#E0CDB6', marginRight: 8 }} />
                            {range.label}
                          </Space>
                        </Radio>
                      ))}
                    </Space>
                  </Radio.Group>

                  <Divider style={{ margin: '16px 0', borderColor: '#e8e8e8' }} />
                  
                  <Text strong style={{ display: 'block', marginBottom: 12, color: '#1a1a1a' }}>Giá tùy chỉnh (VNĐ)</Text>
                  <Slider
                    range
                    min={0}
                    max={2000000}
                    value={priceSliderValue}
                    onChange={onSliderChange}
                    tooltip={{
                      formatter: (value) => `${(value / 1000).toFixed(0)}k`
                    }}
                    style={{ marginBottom: 16 }}
                    railStyle={{ backgroundColor: '#f0f0f0' }}
                    trackStyle={{ backgroundColor: '#E0CDB6' }}
                    handleStyle={{ 
                      borderColor: '#E0CDB6', 
                      backgroundColor: '#fff',
                      width: 16,
                      height: 16
                    }}
                  />
                  <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 12 }}>
                    <Text style={{ color: '#8c8c8c' }}>{(priceSliderValue[0] / 1000).toFixed(0)}k</Text>
                    <Text style={{ color: '#8c8c8c' }}>{(priceSliderValue[1] / 1000).toFixed(0)}k</Text>
                  </Space>
                  <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                    <Button
                      type="primary"
                      icon={<SearchOutlined />}
                      onClick={handleCustomPriceFilter}
                      size="small"
                      style={{ borderRadius: 6 }}
                    >
                      Áp dụng
                    </Button>
                    <Button 
                      onClick={handleResetPriceFilter} 
                      size="small"
                      style={{ 
                        background: '#f5f5f5', 
                        borderColor: '#d9d9d9',
                        color: '#8c8c8c',
                        borderRadius: 6 
                      }}
                    >
                      Xóa
                    </Button>
                  </Space>
                </Panel>
              </Collapse>
            </Card>
          </Col>

          <Col xs={24} md={18}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: '100px 0' }}>
                <Spin size="large" />
                <Text style={{ display: 'block', marginTop: 16, color: '#8c8c8c' }}>Đang tải sản phẩm...</Text>
              </div>
            ) : (
              <>
                {products.length > 0 ? (
                  <Row gutter={[20, 20]}>
                    {products.map((product) => (
                      <Col key={product.id} xs={24} sm={12} md={8} lg={6}>
                        <Card
                          hoverable
                          onClick={() => navigate(`/products/${product.id}`)}
                          cover={
                            <div style={{ position: 'relative', height: 220, overflow: 'hidden', borderRadius: '12px 12px 0 0' }}>
                              <img
                                alt={product.name}
                                src={product.images?.[0]?.imageUrl || "https://via.placeholder.com/300x220?text=No+Image"}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                                onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                                onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                              />
                              {product.categoryName && (
                                <Tag 
                                  style={{ 
                                    position: 'absolute', 
                                    top: 8, 
                                    left: 8, 
                                    borderRadius: 4,
                                    background: 'rgba(0,0,0,0.7)',
                                    color: '#fff'
                                  }}
                                >
                                  {product.categoryName}
                                </Tag>
                              )}
                              {product.brandName && (
                                <Tag 
                                  style={{ 
                                    position: 'absolute', 
                                    top: 8, 
                                    right: 8, 
                                    borderRadius: 4,
                                    background: 'rgba(255,255,255,0.9)',
                                    color: '#3D332A',
                                    fontWeight: 500
                                  }}
                                >
                                  {product.brandName}
                                </Tag>
                              )}
                            </div>
                          }
                          style={{
                            borderRadius: 16,
                            boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                            transition: 'all 0.3s ease',
                            background: 'rgba(255,255,255,0.95)',
                            backdropFilter: "blur(10px)",
                            border: "1px solid rgba(255,255,255,0.2)"
                          }}
                          bodyStyle={{ padding: '16px', minHeight: 120 }}
                          onMouseEnter={(e) => e.currentTarget.style.boxShadow = '0 16px 48px rgba(0,0,0,0.15)'}
                          onMouseLeave={(e) => e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.08)'}
                        >
                          <Card.Meta
                            title={
                              <Text strong style={{ fontSize: 16, lineHeight: 1.4, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {product.name}
                              </Text>
                            }
                            description={
                              <Space direction="vertical" style={{ width: '100%', marginTop: 8 }}>
                                <Text type="danger" strong style={{ fontSize: 18, display: 'block' }}>
                                  {product.price?.toLocaleString("vi-VN")} ₫
                                </Text>
                                {product.brandName && (
                                  <Tag color="purple" style={{ fontSize: 12 }}>
                                    {product.brandName}
                                  </Tag>
                                )}
                                {product.sizes && (
                                  <Text style={{ fontSize: 12, color: '#8c8c8c' }}>
                                    Có sẵn: {product.sizes.filter(s => s.stockQuantity > 0).length} size
                                  </Text>
                                )}
                              </Space>
                            }
                          />
                        </Card>
                      </Col>
                    ))}
                  </Row>
                ) : (
                  <Card
                    style={{ textAlign: 'center', border: 'none', boxShadow: 'none', background: 'rgba(255,255,255,0.9)', borderRadius: 16 }}
                  >
                    <div style={{ padding: '80px 0', color: '#8c8c8c' }}>
                      <SearchOutlined style={{ fontSize: 48, opacity: 0.5 }} />
                      <Title level={4} style={{ color: '#8c8c8c', marginTop: 16 }}>Không tìm thấy sản phẩm</Title>
                      <Text style={{ display: 'block', marginTop: 8 }}>Thử thay đổi bộ lọc hoặc tìm kiếm khác</Text>
                      <Button type="primary" onClick={clearAllFilters} style={{ marginTop: 16, borderRadius: 25 }}>
                        Xóa bộ lọc
                      </Button>
                    </div>
                  </Card>
                )}

                {totalElements > 0 && (
                  <div style={{ textAlign: 'center', marginTop: 40, padding: '24px', background: 'rgba(255,255,255,0.9)', borderRadius: 16, boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
                    <Pagination
                      current={currentPage}
                      pageSize={pageSize}
                      total={totalElements}
                      onChange={setCurrentPage}
                      showSizeChanger
                      showQuickJumper
                      showTotal={(total, range) => `${range[0]}-${range[1]} của ${total} sản phẩm`}
                      style={{ margin: 0 }}
                    />
                  </div>
                )}
              </>
            )}
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ProductsPage;