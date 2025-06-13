import React, { useState, useEffect, useMemo } from "react";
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
  InputNumber,
  Pagination,
  Divider,
} from "antd";
import { SearchOutlined, FolderOutlined } from "@ant-design/icons";
import CustomerHeader from "../layouts/customerHeader/CustomerHeader";
import productService from "../api/productService";
import categoryService from "../api/categoryService";
import { useNavigate, useLocation } from "react-router-dom";

const { Title, Text } = Typography;
const { SHOW_PARENT } = TreeSelect;

const ProductsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(8);
  const [totalElements, setTotalElements] = useState(0);
  const [priceRange, setPriceRange] = useState(null);
  const [minPrice, setMinPrice] = useState(null);
  const [maxPrice, setMaxPrice] = useState(null);

  useEffect(() => {
    fetchCategories();
    const params = new URLSearchParams(location.search);
    const search = params.get("search") || "";
    setSearchValue(search);
    setCurrentPage(1);
  }, [location.search]);

  useEffect(() => {
    fetchProducts();
  }, [currentPage, selectedCategory, searchValue, priceRange, minPrice, maxPrice]);

  const fetchCategories = async () => {
    try {
      const data = await categoryService.getAllCategories();
      setCategories(data || []);
    } catch (error) {
      message.error("Không thể tải danh mục: " + error.message);
    }
  };

  const fetchProducts = async () => {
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
  };

  const handleCategoryChange = (value) => {
    setSelectedCategory(value);
    setCurrentPage(1);
  };

  const handleResetCategory = () => {
    setSelectedCategory(null);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    setCurrentPage(1);
    navigate(`/products?search=${e.target.value}`);
  };

  const handlePriceRangeChange = (value) => {
    setPriceRange(value);
    setMinPrice(null);
    setMaxPrice(null);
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
    setCurrentPage(1);
  };

  // Định nghĩa buildTreeData cho TreeSelect
  const buildTreeData = (list, parentId = null, level = 0) =>
    list
      .filter((item) => item.parentId === parentId)
      .map((item) => ({
        title: <span>{`${'—'.repeat(level)} ${item.name}`}</span>,
        value: item.id,
        key: item.id,
        icon: <FolderOutlined style={{ color: '#1890ff' }} />,
        children: buildTreeData(list, item.id, level + 1),
      }))
      .filter(
        (item) =>
          item.children.length > 0 ||
          list.filter((child) => child.parentId === item.value).length === 0
      );

  // Tối ưu danh sách danh mục bằng useMemo
  const treeData = useMemo(() => buildTreeData(categories), [categories]);

  const priceRanges = [
    { label: "100k - 200k", value: "100000-200000" },
    { label: "200k - 500k", value: "200000-500000" },
    { label: "500k - 1M", value: "500000-1000000" },
    { label: "Trên 1M", value: "1000000-Infinity" },
  ];

  return (
    <div style={{ background: "#f5f5f5", minHeight: "100vh" }}>
      {/* <CustomerHeader /> */}
      <div style={{ maxWidth: 1400, margin: "0 auto", padding: "24px" }}>
        <Row gutter={[24, 24]}>
          {/* Sidebar bộ lọc */}
          <Col xs={24} md={6}>
            <div
              style={{
                background: "#fff",
                padding: "20px",
                borderRadius: 8,
                boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                position: "sticky",
                top: 24,
              }}
            >
              <Title level={4} style={{ marginBottom: 16 }}>
                Bộ lọc sản phẩm
              </Title>
              <Divider style={{ margin: "12px 0" }} />

              {/* Tìm kiếm
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                Tìm kiếm
              </Text>
              <Input
                placeholder="Tìm kiếm sản phẩm..."
                value={searchValue}
                onChange={handleSearchChange}
                prefix={<SearchOutlined />}
                allowClear
                size="large"
                style={{ marginBottom: 20 }}
              /> */}

              {/* Danh mục */}
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                Danh mục
              </Text>
              <TreeSelect
                treeData={treeData}
                value={selectedCategory}
                onChange={handleCategoryChange}
                placeholder="Chọn danh mục"
                allowClear
                size="large"
                style={{ width: "100%", marginBottom: 16 }}
                showSearch
                treeNodeFilterProp="title"
                treeIcon
                treeDefaultExpandAll
                dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
              />
              <Button
                onClick={handleResetCategory}
                style={{ marginBottom: 20 }}
                disabled={!selectedCategory}
                size="large"
              >
                Xóa danh mục
              </Button>

              {/* Khoảng giá */}
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                Khoảng giá
              </Text>
              <Radio.Group
                onChange={(e) => handlePriceRangeChange(e.target.value)}
                value={priceRange}
                style={{ marginBottom: 20 }}
              >
                <Space direction="vertical" size={8}>
                  {priceRanges.map((range) => (
                    <Radio key={range.value} value={range.value}>
                      {range.label}
                    </Radio>
                  ))}
                </Space>
              </Radio.Group>

              {/* Giá tùy chỉnh */}
              <Text strong style={{ display: "block", marginBottom: 8 }}>
                Giá tùy chỉnh
              </Text>
              <Space style={{ marginBottom: 16, width: "100%" }}>
                <InputNumber
                  min={0}
                  placeholder="Từ"
                  value={minPrice}
                  onChange={(value) => setMinPrice(value)}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={(value) => value.replace(/,/g, "")}
                  step={100000}
                  size="large"
                  style={{ width: "45%" }}
                />
                <span>-</span>
                <InputNumber
                  min={0}
                  placeholder="Đến"
                  value={maxPrice}
                  onChange={(value) => setMaxPrice(value)}
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
                  parser={(value) => value.replace(/,/g, "")}
                  step={100000}
                  size="large"
                  style={{ width: "45%" }}
                />
              </Space>
              <Space style={{ width: "100%", justifyContent: "space-between" }}>
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  onClick={handleCustomPriceFilter}
                  size="large"
                >
                  Áp dụng
                </Button>
                <Button onClick={handleResetPriceFilter} size="large">
                  Xóa bộ lọc
                </Button>
              </Space>
            </div>
          </Col>

          {/* Danh sách sản phẩm */}
          <Col xs={24} md={18}>
            <Title level={2} style={{ marginBottom: 24 }}>
              Tất cả sản phẩm
            </Title>
            {loading ? (
              <Spin
                size="large"
                style={{ display: "block", textAlign: "center", margin: "50px 0" }}
              />
            ) : (
              <>
                <Row gutter={[16, 16]}>
                  {products.length > 0 ? (
                    products.map((product) => (
                      <Col key={product.id} xs={24} sm={12} md={8} lg={6}>
                        <Card
                          hoverable
                          onClick={() => navigate(`/products/${product.id}`)}
                          cover={
                            <img
                              alt={product.name}
                              src={
                                product.images?.[0]?.imageUrl ||
                                "https://via.placeholder.com/300"
                              }
                              style={{
                                height: 220,
                                objectFit: "cover",
                                borderRadius: "8px 8px 0 0",
                              }}
                            />
                          }
                          style={{
                            borderRadius: 8,
                            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                            transition: "transform 0.3s",
                          }}
                          bodyStyle={{ padding: 16 }}
                        >
                          <Card.Meta
                            title={
                              <Text strong style={{ fontSize: 16 }}>
                                {product.name}
                              </Text>
                            }
                            description={
                              <Text type="danger" style={{ fontSize: 16 }}>
                                {product.price?.toLocaleString("vi-VN")} ₫
                              </Text>
                            }
                          />
                        </Card>
                      </Col>
                    ))
                  ) : (
                    <Col span={24} style={{ textAlign: "center", padding: 50 }}>
                      <Text type="secondary" style={{ fontSize: 16 }}>
                        Không tìm thấy sản phẩm nào phù hợp.
                      </Text>
                    </Col>
                  )}
                </Row>
                {totalElements > 0 && (
                  <Pagination
                    current={currentPage}
                    pageSize={pageSize}
                    total={totalElements}
                    onChange={setCurrentPage}
                    style={{ textAlign: "center", marginTop: 32 }}
                    showSizeChanger={false}
                    showQuickJumper
                    pageSizeOptions={["8", "16", "24"]}
                  />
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