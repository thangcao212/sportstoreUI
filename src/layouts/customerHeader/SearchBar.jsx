import React from 'react';
import { Input } from 'antd';
import { SearchOutlined } from '@ant-design/icons';

const SearchBar = () => {
  return (
    <Input
      placeholder="Tìm kiếm sản phẩm..."
      prefix={<SearchOutlined />}
      style={{ width: 400, marginLeft: 16 }}
    />
  );
};

export default SearchBar;
