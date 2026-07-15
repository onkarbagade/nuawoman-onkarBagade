import React, { createContext, useContext, useState, useEffect } from 'react';

export interface CartItem {
  id: number;
  title: string;
  image: string;
  brand: string;
  colorName: string;
  colorHex: string;
  size: string;
  price: number;
  quantity: number;
  maxStock: number;
}

interface CartContextType {
  cart: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartItem, 'quantity'>, qty?: number) => void;
  updateQuantity: (id: number, colorName: string, size: string, quantity: number) => void;
  removeFromCart: (id: number, colorName: string, size: string) => void;
  cartCount: number;
  subtotal: number;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem('mini_ecommerce_cart');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to parse cart from localStorage:', e);
      return [];
    }
  });

  const [isCartOpen, setCartOpen] = useState(false);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('mini_ecommerce_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (newItem: Omit<CartItem, 'quantity'>, qty = 1) => {
    setCart((prevCart) => {
      // Find if item with same ID and variant already exists
      const existingItemIndex = prevCart.findIndex(
        (item) =>
          item.id === newItem.id &&
          item.colorName === newItem.colorName &&
          item.size === newItem.size
      );

      if (existingItemIndex > -1) {
        const updatedCart = [...prevCart];
        const existingItem = updatedCart[existingItemIndex];
        const newQty = existingItem.quantity + qty;
        
        // Cap at stock limit
        updatedCart[existingItemIndex] = {
          ...existingItem,
          quantity: Math.min(newQty, newItem.maxStock),
        };
        return updatedCart;
      } else {
        return [...prevCart, { ...newItem, quantity: Math.min(qty, newItem.maxStock) }];
      }
    });
  };

  const updateQuantity = (id: number, colorName: string, size: string, quantity: number) => {
    setCart((prevCart) =>
      prevCart
        .map((item) => {
          if (item.id === id && item.colorName === colorName && item.size === size) {
            // Clamp quantity between 1 and maxStock
            const newQty = Math.max(1, Math.min(quantity, item.maxStock));
            return { ...item, quantity: newQty };
          }
          return item;
        })
    );
  };

  const removeFromCart = (id: number, colorName: string, size: string) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => !(item.id === id && item.colorName === colorName && item.size === size)
      )
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  // Calculate totals
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        cartCount,
        subtotal,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
