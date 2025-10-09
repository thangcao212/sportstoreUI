// // src/contexts/CartContext.jsx
// import React, { createContext, useState, useContext, useEffect } from 'react';
// import cartService from '../api/cartService'; // Path dựa trên folder api của bạn

// // Tạo Context
// export const CartContext = createContext(null);

// /**
//  * Provider cho CartContext.
//  * Quản lý cart state, fetch API khi mount.
//  * updateQuantity: Cập nhật qty real-time, refresh state sau API (không hardcode).
//  */
// export const CartProvider = ({ children }) => {
//   const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 });
//   const [isCartLoading, setIsCartLoading] = useState(true);

//   // Fetch cart từ API
//   const fetchCart = async () => {
//     setIsCartLoading(true);
//     try {
//       const res = await cartService.getCart();
//       setCart(res || { items: [], totalItems: 0, totalPrice: 0 });
//       console.log('CartContext: Fetched cart:', res); // Debug
//     } catch (err) {
//       console.error('CartContext: Failed to fetch cart', err);
//       setCart({ items: [], totalItems: 0, totalPrice: 0 });
//     } finally {
//       setIsCartLoading(false);
//     }
//   };

//   // Refresh cart (gọi sau update quantity/add/remove)
//   const refreshCart = async () => {
//     await fetchCart();
//   };

//   // Add to cart
//   const addToCart = async (productId, quantity, size) => {
//     try {
//       await cartService.addToCart(productId, quantity, size);
//       await refreshCart();
//       return true;
//     } catch (err) {
//       console.error('CartContext: Add to cart failed', err);
//       throw err;
//     }
//   };

//   // Update quantity (THAY ĐỔI CHÍNH: Không hardcode qty, dùng param từ InputNumber, refresh state)
//   const updateQuantity = async (cartItemId, quantity) => {
//     try {
//       await cartService.updateQuantity(cartItemId, quantity); // Gọi API với qty real
//       await refreshCart(); // Sync state mới (tổng totalItems/totalPrice update tự động từ API)
//       return true;
//     } catch (err) {
//       throw err;
//     }
//   };

//   // Remove item
//   const removeItem = async (productId) => {
//     try {
//       await cartService.removeItem(productId);
//       await refreshCart();
//       return true;
//     } catch (err) {
//       throw err;
//     }
//   };

//   // Clear cart
//   const clearCart = async () => {
//     try {
//       await cartService.clearCart();
//       await refreshCart();
//       return true;
//     } catch (err) {
//       throw err;
//     }
//   };

//   // Effect: Fetch cart khi mount
//   useEffect(() => {
//     fetchCart();
//   }, []);

//   // Giá trị Context
//   const contextValue = {
//     cart,
//     isCartLoading,
//     refreshCart,
//     addToCart,
//     updateQuantity, // Expose cho CartPage
//     removeItem,
//     clearCart,
//   };

//   return (
//     <CartContext.Provider value={contextValue}>
//       {children}
//     </CartContext.Provider>
//   );
// };

// // Custom Hook
// export const useCart = () => {
//   const context = useContext(CartContext);
//   if (context === undefined) {
//     throw new Error('useCart must be used within a CartProvider');
//   }
//   return context;
// };