// src/components/GlobalLoginModal.jsx
// Component Modal đăng nhập hiển thị toàn cục khi truy cập trang được bảo vệ HOẶC trang /login.
import React, { useState, useEffect } from 'react';
import { Modal, Form, Input, Button, Typography, Spin, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom'; // Cần navigate để chuyển hướng sau login
import { useAuth } from '../hooks/useAuth'; // Import hook sử dụng AuthContext
import authService from '../api/authService'; // Import service gọi API Auth
import { UserRole } from '../enum/UserRole'; // Import UserRole để chuyển hướng mặc định

const { Title } = Typography;

const GlobalLoginModal = () => {
  // Lấy state và hàm từ AuthContext để điều khiển modal và login
  const {
    showLoginModal, // State hiển thị modal
    closeLoginModal, // Hàm đóng modal
    login, // Hàm login từ Context (để cập nhật trạng thái sau API thành công)
    intendedPath, // Đường dẫn dự định
    setIntendedPath, // Hàm set intendedPath (dùng để xóa sau khi navigate)
    isAuthenticated, // Trạng thái xác thực (để ẩn modal nếu đã login)
    user // Thông tin user
  } = useAuth();

  const navigate = useNavigate(); // Hook để chuyển hướng sau login
  const [isLoading, setIsLoading] = useState(false); // State loading cho form trong modal
  const [form] = Form.useForm(); // Instance của Antd Form

  console.log('GlobalLoginModal component rendered.');
  console.log('[DEBUG GlobalLoginModal Render] showLoginModal:', showLoginModal);
  console.log('[DEBUG GlobalLoginModal Render] isAuthenticated:', isAuthenticated);
  console.log('[DEBUG GlobalLoginModal Render] intendedPath:', intendedPath);


  // Effect để reset form khi modal đóng/mở và xử lý chuyển hướng nếu đã login
  useEffect(() => {
    console.log('GlobalLoginModal useEffect running.');
    console.log('[DEBUG GlobalLoginModal useEffect] showLoginModal:', showLoginModal);
    console.log('[DEBUG GlobalLoginModal useEffect] isAuthenticated:', isAuthenticated);

    // Reset form khi modal đóng
    if (!showLoginModal) {
      form.resetFields(); // Reset form khi modal đóng
      setIsLoading(false); // Đảm bảo loading tắt
      console.log('GlobalLoginModal useEffect: Modal closed, form reset.');
    }

    // Nếu modal mở nhưng user đã đăng nhập (trường hợp xảy ra ngay sau khi login thành công qua modal)
    // Đóng modal và chuyển hướng
    if (showLoginModal && isAuthenticated) {
        console.log('GlobalLoginModal useEffect: Modal is open but user is authenticated. Closing modal and navigating.');
        closeLoginModal(); // Đóng modal

        // Xử lý chuyển hướng sau khi login thành công
        // Nếu intendedPath là /login, chuyển hướng đến trang mặc định thay vì /login lần nữa
        const finalRedirectPath = (intendedPath && intendedPath !== '/login') ?
                                  intendedPath : // Chuyển hướng đến intendedPath nếu có và không phải /login
                                  (user?.role === UserRole.ADMIN ? '/admin' : '/'); // Chuyển hướng mặc định dựa trên role

        console.log('GlobalLoginModal useEffect: Navigating after login. intendedPath:', intendedPath, '-> finalRedirectPath:', finalRedirectPath);
        navigate(finalRedirectPath, { replace: true }); // Chuyển hướng
        setIntendedPath(null); // Xóa intendedPath sau khi chuyển hướng

    }
  }, [showLoginModal, form, isAuthenticated, navigate, intendedPath, setIntendedPath, closeLoginModal, user]); // Dependencies

  // Hàm xử lý khi form trong modal được submit thành công
  const onFinish = async (values) => {
    console.log('GlobalLoginModal Form submitted. Values:', values); // Log giá trị form
    setIsLoading(true); // Bắt đầu loading
    console.log('GlobalLoginModal: Set isLoading to true.');

    try {
      console.log('GlobalLoginModal: Calling authService.login...');
      const response = await authService.login(values);
      console.log('GlobalLoginModal: Login API response received:', response); // Log phản hồi đầy đủ từ API

      // --- DEBUG LOGS CHI TIẾT TRƯỚC KHI KIỂM TRA JWT ---
      console.log('--- DEBUG JWT CHECK ---');
      console.log('Response object:', response);
      console.log('Response data object:', response?.data);
      console.log('Response data JWT value:', response?.data?.jwt);
      console.log('Type of response data JWT:', typeof response?.data?.jwt);
      console.log('Is response?.data?.jwt truthy?', Boolean(response?.data?.jwt));
      console.log('-----------------------');
      // --- KẾT THÚC DEBUG LOGS ---


      if (response?.data?.jwt) {
        console.log('GlobalLoginModal: JWT found in response data. Login API successful.');
        // Gọi hàm login từ AuthContext để cập nhật trạng thái toàn cục và lưu token/user
        // Hàm login trong Context sẽ tự set isAuthenticated = true và đóng modal
        login(response.data.jwt, { email: values.email, role: response.data.role }, response.data.role);

        // Việc chuyển hướng sẽ được xử lý bởi useEffect của component này
        // sau khi state isAuthenticated trong Context thay đổi và modal đóng.
        // Không cần navigate trực tiếp tại đây nữa.

      } else {
         console.warn('GlobalLoginModal: Login API call successful, but JWT check failed. JWT value was:', response?.data?.jwt);
         message.error(response?.message || 'Đăng nhập không thành công, không nhận được token.');
      }

    } catch (error) {
      console.error('GlobalLoginModal: Login API call failed:', error); // Log lỗi đầy đủ
      // Xử lý lỗi từ API (message lỗi đã được đưa vào error.message bởi axiosConfig)
      message.error(error.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.');
    } finally {
      setIsLoading(false); // Kết thúc loading
      console.log('GlobalLoginModal: Set isLoading to false.');
    }
  };

  // Nếu user đã đăng nhập, không render modal
  if (isAuthenticated) {
       console.log('GlobalLoginModal: User is already authenticated, not rendering modal.');
      return null;
  }

   console.log('GlobalLoginModal: User not authenticated, rendering modal structure.');
  return (
    <Modal
      title={
         <Title level={4} style={{ textAlign: 'center', margin: 0 }}>
            Đăng nhập
         </Title>
      }
      open={showLoginModal} // Điều khiển hiển thị modal bằng state từ Context
      onCancel={closeLoginModal} // Hàm đóng modal khi click ra ngoài hoặc nút đóng
      footer={null} // Bỏ footer mặc định của Modal
      closable={!isLoading} // Không cho đóng modal khi đang loading
      maskClosable={!isLoading} // Không cho đóng modal khi click ra ngoài khi đang loading
      centered // Hiển thị modal ở giữa màn hình
      destroyOnClose={true} // Hủy form state khi đóng modal
      // maskStyle={{ backdropFilter: 'blur(5px)' }} // Tùy chọn: làm mờ background
    >
      {/* Bọc form trong Spin để hiển thị loading */}
      <Spin spinning={isLoading}>
        <Form
          form={form}
          name="global_login_form"
          initialValues={{ remember: true }}
          onFinish={onFinish}
          layout="vertical"
          style={{ marginTop: '20px' }} // Thêm khoảng cách với title
        >
          {/* Trường Email */}
          <Form.Item
            name="email"
            label="Email"
            rules={[
              { required: true, message: 'Vui lòng nhập Email!' },
              { type: 'email', message: 'Email không hợp lệ!' }, // Thêm kiểm tra định dạng email
            ]}
          >
            <Input prefix={<UserOutlined className="site-form-item-icon" />} placeholder="Email" />
          </Form.Item>

          {/* Trường Mật khẩu */}
          <Form.Item
            name="password"
            label="Mật khẩu"
            rules={[{ required: true, message: 'Vui lòng nhập Mật khẩu!' }]}
          >
            <Input.Password
              prefix={<LockOutlined className="site-form-item-icon" />}
              placeholder="Mật khẩu"
            />
          </Form.Item>

          {/* Nút Đăng nhập */}
          <Form.Item style={{ marginBottom: 0 }}> {/* Giảm khoảng cách cuối form */}
            <Button type="primary" htmlType="submit" block>
              Đăng nhập
            </Button>
          </Form.Item>

           {/* Link Đăng ký (tùy chọn) - Có thể đặt ngoài Form.Item nếu muốn */}
           {/* Khi bấm vào đây, bạn muốn đóng modal login và chuyển hướng sang trang đăng ký */}
           {/* <Form.Item>
              <Typography.Text>
                 Chưa có tài khoản?{' '}
                 <Button type="link" onClick={() => {
                    closeLoginModal(); // Đóng modal login
                    navigate('/register'); // Chuyển hướng đến trang đăng ký
                 }}>
                    Đăng ký ngay!
                 </Button>
              </Typography.Text>
           </Form.Item> */}

        </Form>
      </Spin>
    </Modal>
  );
};

export default GlobalLoginModal;
