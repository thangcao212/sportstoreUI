import React from 'react';
import { Typography, Row, Col, Form, Input, Button, Card, message, Space } from 'antd';
import CustomerHeader from '../layouts/customerHeader/CustomerHeader';

const { Title, Text } = Typography;
const { TextArea } = Input;

const ContactPage = () => {
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    try {
      // Giả lập gửi dữ liệu form (có thể thay bằng API thực tế)
      console.log('Form submitted:', values);
      message.success('Tin nhắn của bạn đã được gửi thành công!');
      form.resetFields();
    } catch (error) {
      message.error('Có lỗi xảy ra, vui lòng thử lại!');
    }
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh' }}>
      {/* <CustomerHeader /> */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px' }}>
        {/* Banner */}
        <div
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1516321318423-531be145e3e2?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            height: 300,
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <Title
            level={1}
            style={{
              color: '#fff',
              textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
              margin: 0,
            }}
          >
            Liên hệ với chúng tôi
          </Title>
        </div>

        <Row gutter={[24, 24]}>
          {/* Form liên hệ */}
          <Col xs={24} md={12}>
            <Card
              bordered={false}
              style={{
                borderRadius: 8,
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              <Title level={3} style={{ color: '#1890ff', marginBottom: 16 }}>
                Gửi tin nhắn
              </Title>
              <Form
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                style={{ maxWidth: 500 }}
              >
                <Form.Item
                  name="name"
                  label="Họ và tên"
                  rules={[{ required: true, message: 'Vui lòng nhập họ và tên!' }]}
                >
                  <Input placeholder="Nhập họ và tên" size="large" />
                </Form.Item>
                <Form.Item
                  name="email"
                  label="Email"
                  rules={[
                    { required: true, message: 'Vui lòng nhập email!' },
                    { type: 'email', message: 'Email không hợp lệ!' },
                  ]}
                >
                  <Input placeholder="Nhập email" size="large" />
                </Form.Item>
                <Form.Item
                  name="message"
                  label="Tin nhắn"
                  rules={[{ required: true, message: 'Vui lòng nhập tin nhắn!' }]}
                >
                  <TextArea placeholder="Nhập tin nhắn của bạn" rows={5} />
                </Form.Item>
                <Form.Item>
                  <Button
                    type="primary"
                    htmlType="submit"
                    size="large"
                    style={{ width: '100%' }}
                  >
                    Gửi tin nhắn
                  </Button>
                </Form.Item>
              </Form>
            </Card>
          </Col>

          {/* Thông tin liên hệ */}
          <Col xs={24} md={12}>
            <Card
              bordered={false}
              style={{
                borderRadius: 8,
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              }}
            >
              <Title level={3} style={{ color: '#1890ff', marginBottom: 16 }}>
                Thông tin liên hệ
              </Title>
              <Space direction="vertical" size={12}>
                <Text strong>
                210 Nguyễn Lân, P.Phương Liệt, Q.Thanh Xuân, TP Hà Nội
                </Text>
                <Text strong>
                  Điện thoại: <a href="tel:+84912345678">0912 345 678</a>
                </Text>
                <Text strong>
                  Email: <a href="mailto:support@hongphucsport.vn">support@hongphucsport.vn</a>
                </Text>
                <Text strong>Giờ làm việc: 8:00 - 21:00 (Thứ 2 - Chủ nhật)</Text>
              </Space>
              <div style={{ marginTop: 24 }}>
              <iframe
  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3346.7839587696944!2d105.8343584747647!3d20.987984380651163!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135ac671b0b45e5%3A0x93e7bba8a56e0cdd!2zMjEwIFAuIE5ndXnhu4VuIEzDom4sIEtoxrDGoW5nIE1haSwgVGhhbmggWHXDom4sIEjDoCBO4buZaSwgVmnhu4d0IE5hbQ!5e1!3m2!1svi!2s!4v1749101278393!5m2!1svi!2s"
  width="100%"
  height="450"
  style={{ border: 0, borderRadius: 8 }}
  allowFullScreen=""
  loading="lazy"
  referrerPolicy="no-referrer-when-downgrade"
/>

              </div>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  );
};

export default ContactPage;