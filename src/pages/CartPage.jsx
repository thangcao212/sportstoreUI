import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Table, Button, InputNumber, message, Popconfirm, Spin, Empty } from 'antd';
import cartService from '../api/cartService';
import { useNavigate } from 'react-router-dom';

const CartPage = () => {
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const fetchCart = async () => {
    setLoading(true);
    try {
      const res = await cartService.getCart();
      setCart(res.data || { items: [], totalItems: 0, totalPrice: 0 });
    } catch (err) {
      message.error(err.message || 'Không thể tải giỏ hàng');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleQuantityChange = async (cartItemId, quantity) => {
    try {
      const res = await cartService.updateQuantity(cartItemId, quantity);
      setCart(res.data);
      message.success('Cập nhật số lượng thành công!');
    } catch (err) {
      message.error(err.message);
    }
  };

  const handleRemove = async (productId) => {
    try {
      const res = await cartService.removeItem(productId);
      setCart(res.data);
      message.success('Đã xóa sản phẩm khỏi giỏ hàng');
    } catch (err) {
      message.error(err.message);
    }
  };

  const handleClearCart = async () => {
    try {
      const res = await cartService.clearCart();
      setCart(res.data);
      message.success('Đã xóa toàn bộ giỏ hàng');
    } catch (err) {
      message.error(err.message);
    }
  };

  const columns = [
    {
      title: '',
      dataIndex: 'productImageUrl',
      render: (url) => (
        <img
          src={url}
          alt="product"
          style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8 }}
        />
      ),
    },
    {
      title: 'Sản phẩm',
      dataIndex: 'productName',
      render: (text, record) => (
        <div>
          <strong style={{ color: '#1677ff' }}>{text}</strong>
        </div>
      ),
    },
    {
      title: 'Số lượng',
      dataIndex: 'quantity',
      render: (text, record) => (
        <InputNumber
          min={1}
          value={record.quantity}
          onChange={(value) => handleQuantityChange(record.cartItemId, value)}
        />
      ),
    },
    {
      title: 'Giá',
      dataIndex: 'price',
      render: (v) => `${v.toLocaleString()} đ`,
    },
    {
      title:'Size',
      dataIndex:'size',
      render: (text, record) => (
        <div>
          <strong style={{ color: '#1677ff' }}>{text}</strong>
        </div>
      ),
    },
    
    {
      title: 'Thành tiền',
      dataIndex: 'itemTotalPrice',
      render: (v) => `${v.toLocaleString()} đ`,
    },
    {
      title: '',
      render: (_, record) => (
        <Popconfirm
          title="Xóa sản phẩm này?"
          onConfirm={() => handleRemove(record.productId)}
        >
          <Button danger size="small">
            Xóa
          </Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Row gutter={24}>
        {/* Cột trái: Danh sách sản phẩm */}
        <Col xs={24} md={16}>
          <h2>Giỏ hàng của bạn</h2>
          {loading ? (
            <Spin size="large" />
          ) : cart?.items?.length === 0 ? (
            <Empty description="Giỏ hàng trống" />
          ) : (
            <Card bordered={false}>
              <Table
                rowKey="cartItemId"
                dataSource={cart.items}
                columns={columns}
                pagination={false}
              />
            </Card>
          )}
        </Col>

        {/* Cột phải: Summary */}
        <Col xs={24} md={8}>
          <Card  bordered={false}>
           
            <hr />
            <p style={{ fontWeight: 'bold' }}>
              Total: <span style={{ float: 'right' }}>{cart.totalPrice.toLocaleString()} đ</span>
            </p>
            <Button
  type="primary"
  block
  style={{ marginTop: 16 }}
  onClick={() => navigate('/checkout')}
  disabled={cart.items.length === 0}
>
  Tiến hành thanh toán
</Button>
            <Button danger block onClick={handleClearCart} style={{ marginTop: 8 }}>
              Xóa toàn bộ
            </Button>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default CartPage;
