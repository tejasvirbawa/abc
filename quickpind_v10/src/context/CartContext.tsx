import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CartItem, Product, Store } from '../types';

interface CartContextType {
  items: CartItem[];
  storeId: string | null;
  addToCart: (product: Product, storeId: string) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  itemTotal: number;
  totalPrice: number;
  totalQuantity: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [storeId, setStoreId] = useState<string | null>(null);

  const addToCart = (product: Product, newStoreId: string) => {
    if (storeId && storeId !== newStoreId && items.length > 0) {
      if (!window.confirm('Clear cart and add from new store?')) {
        return;
      }
      setItems([]);
    }
    setStoreId(newStoreId);
    
    setItems((prev) => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems(prev => prev.map(item => item.id === productId ? { ...item, quantity } : item));
  };

  const clearCart = () => {
    setItems([]);
    setStoreId(null);
  };

  const itemTotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider value={{ items, storeId, addToCart, removeFromCart, updateQuantity, clearCart, itemTotal, totalPrice: itemTotal, totalQuantity }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
