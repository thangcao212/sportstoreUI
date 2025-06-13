import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Popconfirm,
  message, // Bạn có thể giữ lại message cho một số thông báo nhanh hoặc gỡ bỏ nếu chỉ dùng notification
  Modal,   // Modal và Form, Input chưa được dùng trong đoạn code bạn cung cấp gần đây, nhưng cứ để nếu bạn có kế hoạch sử dụng
  Form,
  Input,
  notification, // 🔥 Thêm import notification
} from 'antd';
import adminUserService from '../../api/admin/adminUserService';

const AdminUserPage = () => {
  const [users, setUsers] = useState([]);
  const [current, setCurrent] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
//   const [editingUser, setEditingUser] = useState(null); // Đã comment
  const [form] = Form.useForm();

  useEffect(() => {
  notification.success({
    message: 'Test Notification',
    description: 'Nếu cái này hiện thì notification OK',
    duration: 5,
  });
}, []);


  const fetchUsers = async (page = 1, size = 10) => {
    setLoading(true);
    try {
      const res = await adminUserService.getUsers(page - 1, size);
      const data = res.data;

      console.log("Users:", data.data);
      setUsers(data.data);
      setCurrent(data.currentPage + 1);
      setPageSize(data.pageSize);
      setTotal(data.totalElements);

      // 🔥 Hiển thị thông báo khi tải danh sách người dùng thành công
      notification.success({
        message: 'Tải dữ liệu thành công',
        description: `Đã tải ${data.data.length} người dùng.`,
        placement: 'topRight', // Vị trí hiển thị thông báo
      });

    } catch (err) {
      // 🔥 Hiển thị thông báo lỗi khi tải danh sách
      notification.error({
        message: 'Lỗi khi tải danh sách người dùng',
        description: err.message || 'Có lỗi xảy ra, vui lòng thử lại.',
        placement: 'topRight',
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (id) => {
    try {
      await adminUserService.deleteUser(id);
      console.log("Attempting to show success notification in handleDelete");
      // 🔥 Hiển thị thông báo khi xoá thành công
      notification.success({
        message: 'Xoá người dùng thành công',
        description: `Người dùng với ID ${id} đã được xoá.`,
        placement: 'topRight',
      });
      fetchUsers(current, pageSize); // Tải lại danh sách người dùng
    } catch (err) {
      // 🔥 Hiển thị thông báo lỗi khi xoá
      notification.error({
        message: 'Lỗi xoá người dùng',
        description: err.message || 'Không thể xoá người dùng, vui lòng thử lại.',
        placement: 'topRight',
      });
    }
  };

//   const handleEdit = (user) => { // Đã comment
//     setEditingUser(user);
//     form.setFieldsValue({
//       username: user.username,
//       email: user.email,
//     });
//   };

//   const handleUpdate = async () => { // Đã comment
//     try {
//       const values = await form.validateFields();
//       await adminUserService.updateUser(editingUser.id, values);
//       notification.success({ // 🔥 Có thể dùng notification ở đây nếu bạn mở lại chức năng sửa
//           message: 'Cập nhật thành công',
//           placement: 'topRight',
//       });
//       setEditingUser(null);
//       fetchUsers(current, pageSize);
//     } catch (err) {
//       console.error(err);
//       notification.error({ // 🔥 Tương tự
//           message: 'Lỗi khi cập nhật',
//           description: err.message || 'Vui lòng kiểm tra lại thông tin.',
//           placement: 'topRight',
//       });
//     }
//   };

  const handleTableChange = (pagination) => {
    fetchUsers(pagination.current, pagination.pageSize);
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id' }, // Thêm key cho cột
    { title: 'Tên', dataIndex: 'username', key: 'username' },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Vai trò', dataIndex: 'role', key: 'role' },
    {
      title: 'Thao tác',
      key: 'actions', // Thêm key cho cột
      render: (_, record) => (
        <>
          {/* <Button type="link" onClick={() => handleEdit(record)}>Sửa</Button> */}
          {/* 🔥 Popconfirm đã có sẵn để xác nhận xoá */}
          <Popconfirm
            title="Xác nhận xoá"
            description={`Bạn có chắc muốn xoá người dùng "${record.username}"?`} // Mô tả chi tiết hơn
            onConfirm={() => handleDelete(record.id)}
            okText="Đồng ý"
            cancelText="Huỷ"
            placement="topRight" // Vị trí của Popconfirm
          >
            <Button type="link" danger>Xoá</Button>
          </Popconfirm>
        </>
      )
    },
  ];

  return (
    <div>
      <h2>Quản lý người dùng</h2>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={users}
        loading={loading}
        pagination={{
          current: current,
          pageSize: pageSize,
          showSizeChanger: true,
          total: total,
          showTotal: (total, range) => (
            <div>{range[0]}-{range[1]} trên {total} người dùng</div>
          )
        }}
        onChange={handleTableChange}
        expandable={{
          expandedRowRender: (record) => {
            if (!record.addresses || record.addresses.length === 0) {
              return <p>Không có địa chỉ</p>;
            }
            return (
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {record.addresses.map((addr) => (
                  <li key={addr.id}>
                    <strong>{addr.recipientName}</strong> – {addr.street}, {addr.ward}, {addr.district}, {addr.city}
                    <br />
                    📞 {addr.phone}
                  </li>
                ))}
              </ul>
            );
          },
          rowExpandable: (record) => record.addresses && record.addresses.length > 0,
        }}
      />
      {/* Modal và Form cho việc sửa người dùng (hiện đang được comment) */}
      {/* {editingUser && (
        <Modal
          title="Sửa thông tin người dùng"
          visible={!!editingUser} // Nên dùng visible thay vì open cho Modal cũ của antd
          onCancel={() => setEditingUser(null)}
          onOk={handleUpdate}
          okText="Cập nhật"
          cancelText="Huỷ"
        >
          <Form form={form} layout="vertical">
            <Form.Item
              name="username"
              label="Tên người dùng"
              rules={[{ required: true, message: 'Vui lòng nhập tên người dùng!' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="email"
              label="Email"
              rules={[{ required: true, message: 'Vui lòng nhập email!' }, { type: 'email', message: 'Email không hợp lệ!'}]}
            >
              <Input />
            </Form.Item>
          </Form>
        </Modal>
      )} */}
    </div>
  );
};

export default AdminUserPage;