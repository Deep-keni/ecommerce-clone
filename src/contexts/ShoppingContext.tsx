import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { initialProducts } from '../data/products';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  image: string;
  images?: string[];
  rating: number;
  reviews: number;
  inStock: boolean;
  sizes?: string[];
  colors?: string[];
  tags: string[];
  brand?: string;
  specifications?: { [key: string]: string };
}

export interface CartItem extends Product {
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface Order {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  items: CartItem[];
  total: number;
  deliveryFee: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  orderDate: string;
  estimatedDelivery: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    phone: string;
  };
}

interface ShoppingContextType {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  addToCart: (product: Product, quantity: number, size?: string, color?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartItemQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  placeOrder: (shippingAddress: Order['shippingAddress'], user: { id: string; email: string; name: string }) => Order;
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviews'>) => void;
  searchProducts: (query: string) => Product[];
  getCartTotal: () => number;
  getDeliveryFee: () => number;
}

const ShoppingContext = createContext<ShoppingContextType | undefined>(undefined);

export function ShoppingProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() => {
    const stored = localStorage.getItem('products');
    return stored ? JSON.parse(stored) : initialProducts;
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    const stored = localStorage.getItem('cart');
    return stored ? JSON.parse(stored) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const stored = localStorage.getItem('orders');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('orders', JSON.stringify(orders));
  }, [orders]);

  const addToCart = (product: Product, quantity: number, size?: string, color?: string) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(
        item => item.id === product.id && item.selectedSize === size && item.selectedColor === color
      );

      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id && item.selectedSize === size && item.selectedColor === color
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prevCart, { ...product, quantity, selectedSize: size, selectedColor: color }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const updateCartItemQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item => (item.id === productId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getDeliveryFee = () => {
    const total = getCartTotal();
    return total > 500 ? 0 : 49; // Free delivery over $500
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
  };

  const placeOrder = (shippingAddress: Order['shippingAddress'], user: { id: string; email: string; name: string }): Order => {
    const orderDate = new Date();
    const estimatedDelivery = new Date(orderDate);
    estimatedDelivery.setDate(estimatedDelivery.getDate() + 5); // 5 days delivery

    const newOrder: Order = {
      id: `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      userEmail: user.email,
      userName: user.name,
      items: [...cart],
      total: getCartTotal(),
      deliveryFee: getDeliveryFee(),
      status: 'pending',
      orderDate: orderDate.toISOString(),
      estimatedDelivery: estimatedDelivery.toISOString(),
      shippingAddress
    };

    setOrders(prev => [...prev, newOrder]);
    
    // Simulate email notification
    console.log('Order confirmation email sent to:', user.email);
    console.log('Order details:', newOrder);

    clearCart();
    return newOrder;
  };

  const addProduct = (product: Omit<Product, 'id' | 'rating' | 'reviews'>) => {
    const newProduct: Product = {
      ...product,
      id: `prod-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      rating: 0,
      reviews: 0
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const searchProducts = (query: string): Product[] => {
    if (!query.trim()) return products;

    const lowerQuery = query.toLowerCase();
    
    return products.filter(product => {
      const nameMatch = product.name.toLowerCase().includes(lowerQuery);
      const descMatch = product.description.toLowerCase().includes(lowerQuery);
      const categoryMatch = product.category.toLowerCase().includes(lowerQuery);
      const tagMatch = product.tags.some(tag => tag.toLowerCase().includes(lowerQuery));
      const brandMatch = product.brand?.toLowerCase().includes(lowerQuery);

      // Fuzzy matching for common typos
      const fuzzyName = product.name.toLowerCase().replace(/\s/g, '');
      const fuzzyQuery = lowerQuery.replace(/\s/g, '');
      const fuzzyMatch = fuzzyName.includes(fuzzyQuery) || fuzzyQuery.includes(fuzzyName);

      return nameMatch || descMatch || categoryMatch || tagMatch || brandMatch || fuzzyMatch;
    });
  };

  return (
    <ShoppingContext.Provider
      value={{
        products,
        cart,
        orders,
        addToCart,
        removeFromCart,
        updateCartItemQuantity,
        clearCart,
        placeOrder,
        addProduct,
        searchProducts,
        getCartTotal,
        getDeliveryFee
      }}
    >
      {children}
    </ShoppingContext.Provider>
  );
}

export function useShopping() {
  const context = useContext(ShoppingContext);
  if (context === undefined) {
    throw new Error('useShopping must be used within a ShoppingProvider');
  }
  return context;
}
