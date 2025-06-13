import React from 'react';
import { Badge } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const CartIcon = () => {
  const navigate = useNavigate();
  const cartCount = 3; // sau này lấy từ context/store

  return (
    <div className="header-cart-container" onClick={() => navigate('/cart')}>
      <Badge count={cartCount} size="small" offset={[0, 8]}>
        <ShoppingCartOutlined className="header-cart" />
      </Badge>
    </div>
  );
};

export default CartIcon;
