import { db } from './firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  arrayUnion,
  arrayRemove,
  increment,
  Timestamp,
  orderBy,
  limit,
  onSnapshot,
  Unsubscribe,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Order, Review, Coupon, Notification, Wallet, WalletTransaction,
  Favorite, Driver, RecentSearch, SavedAddress, User
} from '../types';

// ============= Users =============

export async function createUserDocument(uid: string, data: Partial<User>) {
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const referralCode = `QP${uid.slice(0, 6).toUpperCase()}`;
      await setDoc(ref, {
        ...data,
        wallet: 0,
        rewardPoints: 0,
        referralCode,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.error('Error creating user document:', error);
  }
}

export async function getUserDocument(uid: string): Promise<User | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { id: snap.id, ...snap.data() } as User : null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}

export async function updateUserDocument(uid: string, data: Partial<User>) {
  try {
    await updateDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() });
  } catch (error) {
    console.error('Error updating user:', error);
  }
}

// ============= Saved Addresses =============

export async function addSavedAddress(uid: string, address: Omit<SavedAddress, 'id'>) {
  try {
    const id = `addr_${Date.now()}`;
    const newAddr = { ...address, id };
    await updateDoc(doc(db, 'users', uid), {
      savedAddresses: arrayUnion(newAddr),
    });
    return id;
  } catch (error) {
    console.error('Error adding address:', error);
    throw error;
  }
}

export async function removeSavedAddress(uid: string, addressId: string, addresses: SavedAddress[]) {
  try {
    const addr = addresses.find(a => a.id === addressId);
    if (addr) {
      await updateDoc(doc(db, 'users', uid), {
        savedAddresses: arrayRemove(addr),
      });
    }
  } catch (error) {
    console.error('Error removing address:', error);
    throw error;
  }
}

// ============= Orders =============

export async function createOrder(orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) {
  try {
    const docRef = await addDoc(collection(db, 'orders'), {
      ...orderData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: Order['status'],
  extra?: Record<string, any>
) {
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: Timestamp.now(),
      ...(extra || {}),
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Order));
  } catch (error) {
    console.error('Error fetching user orders:', error);
    return [];
  }
}

export function subscribeToOrder(orderId: string, cb: (order: Order | null) => void): Unsubscribe {
  return onSnapshot(doc(db, 'orders', orderId), (snap) => {
    cb(snap.exists() ? { id: snap.id, ...snap.data() } as Order : null);
  });
}

export function subscribeToAllOrders(cb: (orders: Order[]) => void): Unsubscribe {
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snap) => {
    cb(snap.docs.map(d => ({ id: d.id, ...d.data() } as Order)));
  });
}

// ============= Reviews =============

export async function createReview(reviewData: Omit<Review, 'id' | 'createdAt'>) {
  try {
    const ref = await addDoc(collection(db, 'reviews'), {
      ...reviewData,
      createdAt: Timestamp.now(),
    });
    // Update store rating
    await recalculateStoreRating(reviewData.storeId);
    return ref.id;
  } catch (error) {
    console.error('Error creating review:', error);
    throw error;
  }
}

async function recalculateStoreRating(storeId: string) {
  try {
    const snap = await getDocs(
      query(collection(db, 'reviews'), where('storeId', '==', storeId))
    );
    const reviews = snap.docs.map(d => d.data());
    if (reviews.length === 0) return;
    const avg = reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length;
    await updateDoc(doc(db, 'stores', storeId), {
      rating: parseFloat(avg.toFixed(1)),
    });
  } catch (e) {}
}

export async function getStoreReviews(storeId: string): Promise<Review[]> {
  try {
    const q = query(
      collection(db, 'reviews'),
      where('storeId', '==', storeId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Review));
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return [];
  }
}

// ============= Coupons =============

export async function validateCoupon(code: string, amount: number): Promise<Coupon | null> {
  try {
    const q = query(
      collection(db, 'coupons'),
      where('code', '==', code.toUpperCase()),
      where('isActive', '==', true)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;

    const coupon = { id: snap.docs[0].id, ...snap.docs[0].data() } as Coupon;
    const now = new Date();
    const expires = new Date(coupon.expiresAt);

    if (now > expires) return null;
    if (coupon.usedCount >= coupon.maxUses) return null;
    if (amount < coupon.minAmount) return null;

    return coupon;
  } catch (error) {
    console.error('Error validating coupon:', error);
    return null;
  }
}

export async function redeemCoupon(couponId: string) {
  try {
    await updateDoc(doc(db, 'coupons', couponId), {
      usedCount: increment(1),
    });
  } catch (error) {
    console.error('Error redeeming coupon:', error);
  }
}

export function calculateCouponDiscount(coupon: Coupon, amount: number): number {
  if (coupon.discountType === 'percent') {
    const disc = (amount * coupon.discount) / 100;
    return coupon.maxDiscount ? Math.min(disc, coupon.maxDiscount) : disc;
  }
  return Math.min(coupon.discount, amount);
}

// ============= Favorites =============

export async function getUserFavorites(userId: string): Promise<Favorite[]> {
  try {
    const q = query(
      collection(db, 'favorites'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Favorite));
  } catch (error) {
    console.error('Error fetching favorites:', error);
    return [];
  }
}

export async function toggleFavorite(userId: string, storeId?: string, productId?: string): Promise<boolean> {
  try {
    const constraints: any[] = [where('userId', '==', userId)];
    if (storeId) constraints.push(where('storeId', '==', storeId));
    if (productId) constraints.push(where('productId', '==', productId));

    const snap = await getDocs(query(collection(db, 'favorites'), ...constraints));
    if (!snap.empty) {
      await deleteDoc(snap.docs[0].ref);
      return false;
    } else {
      await addDoc(collection(db, 'favorites'), {
        userId,
        storeId: storeId || null,
        productId: productId || null,
        createdAt: Timestamp.now(),
      });
      return true;
    }
  } catch (error) {
    console.error('Error toggling favorite:', error);
    return false;
  }
}

export async function isFavorite(userId: string, storeId?: string, productId?: string): Promise<boolean> {
  try {
    const constraints: any[] = [where('userId', '==', userId)];
    if (storeId) constraints.push(where('storeId', '==', storeId));
    if (productId) constraints.push(where('productId', '==', productId));
    const snap = await getDocs(query(collection(db, 'favorites'), ...constraints));
    return !snap.empty;
  } catch {
    return false;
  }
}

// ============= Wallet =============

export async function getWallet(userId: string): Promise<{ balance: number; transactions: WalletTransaction[] }> {
  try {
    const userSnap = await getDoc(doc(db, 'users', userId));
    const balance = userSnap.exists() ? (userSnap.data().wallet || 0) : 0;

    const txSnap = await getDocs(
      query(
        collection(db, 'walletTransactions'),
        where('userId', '==', userId),
        orderBy('createdAt', 'desc'),
        limit(20)
      )
    );
    const transactions = txSnap.docs.map(d => ({ id: d.id, ...d.data() } as WalletTransaction));
    return { balance, transactions };
  } catch (error) {
    console.error('Error fetching wallet:', error);
    return { balance: 0, transactions: [] };
  }
}

export async function creditWallet(userId: string, amount: number, description: string, orderId?: string) {
  try {
    await updateDoc(doc(db, 'users', userId), { wallet: increment(amount) });
    await addDoc(collection(db, 'walletTransactions'), {
      userId,
      amount,
      type: 'credit',
      description,
      orderId: orderId || null,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error crediting wallet:', error);
  }
}

export async function debitWallet(userId: string, amount: number, description: string, orderId?: string) {
  try {
    const userSnap = await getDoc(doc(db, 'users', userId));
    const balance = userSnap.exists() ? (userSnap.data().wallet || 0) : 0;
    if (balance < amount) throw new Error('Insufficient wallet balance');

    await updateDoc(doc(db, 'users', userId), { wallet: increment(-amount) });
    await addDoc(collection(db, 'walletTransactions'), {
      userId,
      amount,
      type: 'debit',
      description,
      orderId: orderId || null,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error debiting wallet:', error);
    throw error;
  }
}

// ============= Rewards =============

export async function addRewardPoints(userId: string, points: number, reason: string) {
  try {
    await updateDoc(doc(db, 'users', userId), {
      rewardPoints: increment(points),
    });
  } catch (error) {
    console.error('Error adding reward points:', error);
  }
}

// ============= Notifications =============

export async function createNotification(data: Omit<Notification, 'id' | 'createdAt'>) {
  try {
    await addDoc(collection(db, 'notifications'), {
      ...data,
      read: false,
      createdAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}

export async function getUserNotifications(userId: string): Promise<Notification[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Notification));
  } catch (error) {
    console.error('Error fetching notifications:', error);
    return [];
  }
}

export async function markNotificationAsRead(notificationId: string) {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), { read: true });
  } catch (error) {
    console.error('Error marking notification:', error);
  }
}

export async function markAllNotificationsRead(userId: string) {
  try {
    const snap = await getDocs(
      query(collection(db, 'notifications'), where('userId', '==', userId), where('read', '==', false))
    );
    await Promise.all(snap.docs.map(d => updateDoc(d.ref, { read: true })));
  } catch (error) {
    console.error('Error marking all notifications read:', error);
  }
}

// ============= Recent Searches =============

export async function saveRecentSearch(userId: string, searchQuery: string) {
  try {
    // Remove duplicates first
    const existing = await getDocs(
      query(
        collection(db, 'recentSearches'),
        where('userId', '==', userId),
        where('query', '==', searchQuery)
      )
    );
    await Promise.all(existing.docs.map(d => deleteDoc(d.ref)));

    await addDoc(collection(db, 'recentSearches'), {
      userId,
      query: searchQuery,
      createdAt: Timestamp.now(),
    });

    // Keep only last 10
    const allSnap = await getDocs(
      query(collection(db, 'recentSearches'), where('userId', '==', userId), orderBy('createdAt', 'desc'))
    );
    if (allSnap.docs.length > 10) {
      const toDelete = allSnap.docs.slice(10);
      await Promise.all(toDelete.map(d => deleteDoc(d.ref)));
    }
  } catch (error) {
    console.error('Error saving recent search:', error);
  }
}

export async function getRecentSearches(userId: string): Promise<string[]> {
  try {
    const q = query(
      collection(db, 'recentSearches'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(8)
    );
    const snap = await getDocs(q);
    return snap.docs.map(d => d.data().query as string);
  } catch (error) {
    console.error('Error fetching recent searches:', error);
    return [];
  }
}

export async function clearRecentSearches(userId: string) {
  try {
    const snap = await getDocs(
      query(collection(db, 'recentSearches'), where('userId', '==', userId))
    );
    await Promise.all(snap.docs.map(d => deleteDoc(d.ref)));
  } catch (error) {
    console.error('Error clearing recent searches:', error);
  }
}

// ============= Drivers =============

export async function getAvailableDrivers() {
  try {
    const q = query(collection(db, 'drivers'), where('isAvailable', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Driver));
  } catch (error) {
    console.error('Error fetching drivers:', error);
    return [];
  }
}

export async function assignDriverToOrder(orderId: string, driverId: string) {
  try {
    await Promise.all([
      updateDoc(doc(db, 'orders', orderId), {
        driverId,
        status: 'accepted',
        updatedAt: Timestamp.now(),
      }),
      updateDoc(doc(db, 'drivers', driverId), {
        isAvailable: false,
        currentOrderId: orderId,
      }),
    ]);
  } catch (error) {
    console.error('Error assigning driver:', error);
    throw error;
  }
}

export async function completeDelivery(orderId: string, driverId: string) {
  try {
    await Promise.all([
      updateDoc(doc(db, 'orders', orderId), {
        status: 'delivered',
        updatedAt: Timestamp.now(),
      }),
      updateDoc(doc(db, 'drivers', driverId), {
        isAvailable: true,
        currentOrderId: null,
        earnings: increment(50),
        totalDeliveries: increment(1),
      }),
    ]);
  } catch (error) {
    console.error('Error completing delivery:', error);
    throw error;
  }
}

export async function getDriverEarnings(driverId: string): Promise<{ today: number; total: number; deliveries: number }> {
  try {
    const driverSnap = await getDoc(doc(db, 'drivers', driverId));
    const data = driverSnap.data();
    return {
      today: 0,
      total: data?.earnings || 0,
      deliveries: data?.totalDeliveries || 0,
    };
  } catch (error) {
    return { today: 0, total: 0, deliveries: 0 };
  }
}

// ============= Referral =============

export async function applyReferral(newUserId: string, referralCode: string) {
  try {
    const snap = await getDocs(
      query(collection(db, 'users'), where('referralCode', '==', referralCode))
    );
    if (snap.empty) return false;

    const referrerId = snap.docs[0].id;
    // Credit referrer
    await creditWallet(referrerId, 50, 'Referral bonus - friend joined QuickPind');
    // Credit new user
    await creditWallet(newUserId, 25, 'Welcome bonus - joined via referral');
    return true;
  } catch (error) {
    console.error('Error applying referral:', error);
    return false;
  }
}
