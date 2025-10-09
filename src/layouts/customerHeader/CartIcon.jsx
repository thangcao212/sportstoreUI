import React from 'react';
import { Badge } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';

const CartIcon = () => {
  const navigate = useNavigate();
  const cartCount = 3; // sau này lấy từ context/store

  return (
    <div className="cart-icon-container" onClick={() => navigate('/cart')}>
      <Badge count={cartCount} size="small" offset={[8, 8]} className="cart-badge">
        <ShoppingCartOutlined className="header-cart-icon" style={{ fontSize: '24px', color: '#fff', cursor: 'pointer', transition: 'transform 0.3s ease' }} />
      </Badge>
      <style jsx>{`
        .cart-icon-container:hover .header-cart-icon {
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
};

export default CartIcon;