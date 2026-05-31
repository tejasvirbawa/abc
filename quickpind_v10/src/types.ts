export interface Product {
  id: string;
  name: string;
  description: string;
  marketPrice: number;
  price: number;
  image: string;
  isVeg: boolean;
  storeId?: string;
  stock?: boolean;
  discount?: number;
  category?: string;
  createdAt?: string;
}

export interface Store {
  id: string;
  name: string;
  image: string;
  rating: number;
  time?: string;
  distance?: string | number;
  city?: string;
  offers: string;
  tags: string[];
  products?: Product[];
  location?: { lat: number; lng: number };
  isOpen?: boolean;
  openTime?: string;
  closeTime?: string;
  createdAt?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Category {
  id: string;
  name: string;
  image: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  address: string;
  phone?: string;
  location?: { lat: number; lng: number };
  isAutoDetected: boolean;
  isAdmin?: boolean;
  wallet?: number;
  rewardPoints?: number;
  referralCode?: string;
  fcmToken?: string;
  savedAddresses?: SavedAddress[];
  createdAt: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  address: string;
  location?: { lat: number; lng: number };
  isDefault: boolean;
}

export interface Order {
  id: string;
  userId: string;
  storeId: string;
  storeName?: string;
  items: CartItem[];
  total: number;
  status: 'pending' | 'accepted' | 'preparing' | 'picked_up' | 'on_the_way' | 'delivered' | 'cancelled';
  customerName: string;
  customerAddress: string;
  phoneNumber: string;
  paymentMethod: string;
  utr?: string;
  driverId?: string;
  deliveryOtp?: string;
  scheduledTime?: string;
  couponCode?: string;
  discount?: number;
  deliveryFee?: number;
  createdAt: any;
  updatedAt: any;
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  vehicle: string;
  vehicleNumber?: string;
  rating: number;
  isAvailable: boolean;
  currentOrderId?: string;
  location?: { lat: number; lng: number };
  earnings?: number;
  totalDeliveries?: number;
  createdAt: string;
}

export interface Review {
  id: string;
  productId?: string;
  storeId: string;
  userId: string;
  userName: string;
  orderId?: string;
  rating: number;
  comment: string;
  createdAt: any;
}

export interface Coupon {
  id: string;
  code: string;
  discount: number;
  discountType: 'percent' | 'flat';
  minAmount: number;
  maxDiscount?: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'order' | 'promo' | 'system' | 'driver';
  read: boolean;
  orderId?: string;
  createdAt: any;
}

export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  createdAt: string;
}

export interface WalletTransaction {
  id: string;
  userId: string;
  walletId: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  orderId?: string;
  createdAt: any;
}

export interface Favorite {
  id: string;
  userId: string;
  storeId?: string;
  productId?: string;
  createdAt: any;
}

export interface RecentSearch {
  id: string;
  userId: string;
  query: string;
  createdAt: any;
}
