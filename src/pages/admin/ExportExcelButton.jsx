import React, { useState, useEffect } from 'react';
import { Button, Modal, Form, Select, Input, DatePicker, InputNumber, Row, Col, Space, message, Spin } from 'antd';
import { ExportOutlined, DownloadOutlined, CloseOutlined } from '@ant-design/icons';
import adminOrderService from '../../api/admin/adminOrderService';
import productService from '../../api/productService'; // IMPORT productService
import dayjs from 'dayjs';

const { Option } = Select;
const { RangePicker } = DatePicker;

const ExportExcelButton = ({ provinces = [], currentFilters = {} }) => {
  const [isExportModalVisible, setIsExportModalVisible] = useState(false);
  const [exportForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [wards, setWards] = useState([]);
  const [emails, setEmails] = useState([]);
  const [products, setProducts] = useState([]);
  const [loadingEmails, setLoadingEmails] = useState(false);
  const [loadingProducts, setLoadingProducts] = useState(false);

  // Map tiếng Việt
  const orderStatusMap = {
    PENDING: "Chờ xác nhận",
    WAITING_FOR_PAYMENT: "Chờ thanh toán", 
    PROCESSING: "Đang xử lý",
    SHIPPED: "Đã gửi hàng",
    DELIVERED: "Đã giao hàng",
    CANCELED: "Đã hủy",
    COMPLETED: "Hoàn thành",
  };

  const paymentStatusMap = {
    PENDING: "Chờ thanh toán", 
    PAID: "Đã thanh toán",
    CANCELLED: "Đã hủy",
    REFUNDED: "Đã hoàn tiền",
  };

  const paymentMethodMap = {
    COD: "Thanh toán khi nhận",
    SEPAY: "Chuyển khoản ngân hàng", 
  };

  // Load emails và products khi modal mở
  useEffect(() => {
    if (isExportModalVisible) {
      loadEmails();
      loadProducts();
    }
  }, [isExportModalVisible]);

  // Load danh sách email
  const loadEmails = async () => {
    try {
      setLoadingEmails(true);
      const emailList = await adminOrderService.getUniqueUserEmails();
      setEmails(emailList || []);
    } catch (error) {
      console.error('Error loading emails:', error);
      setEmails([]);
    } finally {
      setLoadingEmails(false);
    }
  };

  // Load danh sách sản phẩm - SỬ DỤNG productService từ code bạn cung cấp
  const loadProducts = async () => {
    try {
      setLoadingProducts(true);
      // Sử dụng productService.getAllProducts() giống như trong AdminReviewListPage
      const productList = await productService.getAllProducts();
      setProducts(productList || []);
    } catch (error) {
      console.error('Error loading products:', error);
      message.error('Không thể tải danh sách sản phẩm');
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  };

  // Xử lý khi chọn tỉnh - FIX: Đảm bảo setWards hoạt động đúng
  const handleProvinceChange = (provinceCode) => {
    exportForm.setFieldsValue({ wardCode: undefined });
    setWards([]);
    
    if (provinceCode) {
      const selectedProvince = provinces.find(p => p.code === provinceCode);
      if (selectedProvince && selectedProvince.wards) {
        setWards(selectedProvince.wards);
      } else {
        setWards([]);
      }
    }
  };

  // Xử lý export
  const handleExport = async (values) => {
    try {
      setLoading(true);
      
      // Transform values để match API
      const exportFilters = {
        ...values,
        // Xử lý date range
        startDate: values.dateRange?.[0] ? values.dateRange[0].format('YYYY-MM-DD') : undefined,
        endDate: values.dateRange?.[1] ? values.dateRange[1].format('YYYY-MM-DD') : undefined,
        // Xử lý emails - chuyển array thành string phân cách bằng dấu phẩy
        emails: values.emails ? values.emails.join(',') : undefined,
        // Xóa field không cần thiết
        dateRange: undefined,
      };

      // Gọi API export
      const blob = await adminOrderService.exportOrdersToExcel(exportFilters);
      
      // Tạo URL download
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `orders_export_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      
      message.success('Xuất file Excel thành công!');
      setIsExportModalVisible(false);
      exportForm.resetFields();
      
    } catch (error) {
      console.error('Export error:', error);
      // Error đã được xử lý trong service
    } finally {
      setLoading(false);
    }
  };

  // Điền filters hiện tại vào form
  const fillCurrentFilters = () => {
    if (currentFilters) {
      const formValues = { ...currentFilters };
      
      // Xử lý date range nếu có
      if (currentFilters.startDate || currentFilters.endDate) {
        formValues.dateRange = [
          currentFilters.startDate ? dayjs(currentFilters.startDate) : null,
          currentFilters.endDate ? dayjs(currentFilters.endDate) : null
        ].filter(Boolean);
      }
      
      // Xử lý emails nếu có (chuyển từ string sang array)
      if (currentFilters.emails) {
        formValues.emails = Array.isArray(currentFilters.emails) 
          ? currentFilters.emails 
          : currentFilters.emails.split(',').map(email => email.trim());
      }
      
      exportForm.setFieldsValue(formValues);
      
      // Load wards nếu có provinceCode
      if (currentFilters.provinceCode) {
        handleProvinceChange(currentFilters.provinceCode);
      }
    }
  };

  const showExportModal = () => {
    setIsExportModalVisible(true);
    // Reset form và điền filters hiện tại
    setTimeout(() => {
      exportForm.resetFields();
      fillCurrentFilters();
    }, 100);
  };

  return (
    <>
      <Button 
        type="primary" 
        icon={<ExportOutlined />}
        onClick={showExportModal}
        style={{ background: '#52c41a', borderColor: '#52c41a' }}
      >
        Xuất Excel
      </Button>

      <Modal
        title={
          <Space>
            <DownloadOutlined />
            <span>Xuất đơn hàng ra Excel</span>
          </Space>
        }
        open={isExportModalVisible}
        onCancel={() => setIsExportModalVisible(false)}
        footer={null}
        width={800}
        destroyOnClose
      >
        <Spin spinning={loading}>
          <Form
            form={exportForm}
            layout="vertical"
            onFinish={handleExport}
            size="middle"
          >
            <Row gutter={16}>
              {/* Khoảng thời gian */}
              <Col span={24}>
                <Form.Item name="dateRange" label="Khoảng thời gian">
                  <RangePicker 
                    format="DD/MM/YYYY"
                    style={{ width: '100%' }}
                    placeholder={['Từ ngày', 'Đến ngày']}
                  />
                </Form.Item>
              </Col>

              {/* Trạng thái đơn hàng */}
              <Col span={12}>
                <Form.Item name="status" label="Trạng thái đơn hàng">
                  <Select 
                    mode="multiple" 
                    placeholder="Chọn trạng thái"
                    allowClear
                  >
                    {Object.entries(orderStatusMap).map(([key, label]) => (
                      <Option key={key} value={key}>{label}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              {/* Phương thức thanh toán */}
              <Col span={12}>
                <Form.Item name="paymentMethod" label="Phương thức thanh toán">
                  <Select 
                    mode="multiple" 
                    placeholder="Chọn phương thức"
                    allowClear
                  >
                    {Object.entries(paymentMethodMap).map(([key, label]) => (
                      <Option key={key} value={key}>{label}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              {/* Trạng thái thanh toán */}
              <Col span={12}>
                <Form.Item name="paymentStatus" label="Trạng thái thanh toán">
                  <Select 
                    mode="multiple" 
                    placeholder="Chọn trạng thái TT"
                    allowClear
                  >
                    {Object.entries(paymentStatusMap).map(([key, label]) => (
                      <Option key={key} value={key}>{label}</Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              {/* Khoảng tổng tiền */}
              <Col span={12}>
                <Form.Item name="minTotalAmount" label="Tổng tiền tối thiểu">
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    placeholder="0"
                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => value.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item name="maxTotalAmount" label="Tổng tiền tối đa">
                  <InputNumber
                    min={0}
                    style={{ width: '100%' }}
                    placeholder="Không giới hạn"
                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                    parser={value => value.replace(/\$\s?|(,*)/g, '')}
                  />
                </Form.Item>
              </Col>

              {/* Tìm kiếm chung */}
              <Col span={24}>
                <Form.Item name="search" label="Tìm kiếm (tên, SĐT, địa chỉ)">
                  <Input placeholder="Nhập từ khóa tìm kiếm..." allowClear />
                </Form.Item>
              </Col>

              {/* Email khách hàng - FIXED: Chuyển thành Select với mode="multiple" */}
              <Col span={24}>
                <Form.Item name="emails" label="Email khách hàng">
                  <Select 
                    mode="multiple"
                    placeholder="Chọn email từ danh sách"
                    allowClear
                    loading={loadingEmails}
                    filterOption={(input, option) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    options={emails.map(email => ({
                      value: email.value || email,
                      label: email.label || email
                    }))}
                  />
                </Form.Item>
              </Col>

              {/* Địa chỉ - FIXED: Đảm bảo wards hoạt động đúng */}
              <Col span={12}>
                <Form.Item name="provinceCode" label="Tỉnh/Thành phố">
                  <Select 
                    placeholder="Chọn tỉnh/thành phố"
                    onChange={handleProvinceChange}
                    allowClear
                    showSearch
                    optionFilterProp="children"
                  >
                    {provinces.map(province => (
                      <Option key={province.code} value={province.code}>
                        {province.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col>

              {/* <Col span={12}>
                <Form.Item name="wardCode" label="Phường/Xã">
                  <Select 
                    placeholder={wards.length > 0 ? "Chọn phường/xã" : "Vui lòng chọn tỉnh trước"}
                    allowClear
                    showSearch
                    optionFilterProp="children"
                    disabled={wards.length === 0}
                  >
                    {wards.map(ward => (
                      <Option key={ward.code} value={ward.code}>
                        {ward.name}
                      </Option>
                    ))}
                  </Select>
                </Form.Item>
              </Col> */}

              {/* Sản phẩm - FIXED: Sử dụng danh sách sản phẩm từ productService */}
              <Col span={24}>
                <Form.Item name="productId" label="Sản phẩm">
                  <Select 
                    placeholder="Chọn sản phẩm"
                    allowClear
                    showSearch
                    optionFilterProp="children"
                    loading={loadingProducts}
                    filterOption={(input, option) =>
                      (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                  >
                    {products.map(product => (
                      <Option key={product.id} value={product.id}>
                        {product.name} (ID: {product.id})
                      </Option>
                    ))}
                    {products.length === 0 && !loadingProducts && (
                      <Option value="" disabled>
                        Không có sản phẩm nào
                      </Option>
                    )}
                  </Select>
                </Form.Item>
              </Col>
            </Row>

            {/* Buttons */}
            <div style={{ textAlign: 'right', marginTop: 24 }}>
              <Space>
                <Button 
                  onClick={() => setIsExportModalVisible(false)}
                  icon={<CloseOutlined />}
                >
                  Hủy
                </Button>
                <Button 
                  type="primary" 
                  htmlType="submit"
                  icon={<DownloadOutlined />}
                  loading={loading}
                >
                  Xuất Excel
                </Button>
              </Space>
            </div>
          </Form>
        </Spin>

        {/* Hướng dẫn */}
        <div style={{ marginTop: 16, padding: 12, background: '#f0f8ff', borderRadius: 6 }}>
          <strong>💡 Lưu ý:</strong>
          <ul style={{ margin: '8px 0 0 0', paddingLeft: 20 }}>
            <li>Có thể export tất cả đơn hàng bằng cách không chọn bất kỳ filter nào</li>
            <li>File Excel sẽ chứa đầy đủ thông tin đơn hàng, khách hàng và sản phẩm</li>
            <li>Dữ liệu được export theo thời gian thực, đảm bảo tính chính xác</li>
          </ul>
        </div>
      </Modal>
    </>
  );
};

export default ExportExcelButton;