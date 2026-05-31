import { db } from './firebase';
import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  QueryConstraint,
  limit,
  orderBy,
  onSnapshot,
  Unsubscribe,
} from 'firebase/firestore';
import { Store, Product, Category } from '../types';

// ============= Categories =============

export async function getCategories(): Promise<Category[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category));
  } catch {
    try {
      const snapshot = await getDocs(collection(db, 'categories'));
      return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Category));
    } catch (error) {
      console.error('Error fetching categories:', error);
      return [];
    }
  }
}

// ============= Stores =============

export async function getStores(constraints: QueryConstraint[] = []): Promise<Store[]> {
  try {
    const q = query(collection(db, 'stores'), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Store));
  } catch (error) {
    console.error('Error fetching stores:', error);
    return [];
  }
}

export async function getStoreById(storeId: string): Promise<Store | null> {
  try {
    const docRef = doc(db, 'stores', storeId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Store;
    }
    return null;
  } catch (error) {
    console.error('Error fetching store:', error);
    return null;
  }
}

export function subscribeToStore(storeId: string, cb: (store: Store | null) => void): Unsubscribe {
  return onSnapshot(doc(db, 'stores', storeId), (snap) => {
    if (snap.exists()) {
      cb({ id: snap.id, ...snap.data() } as Store);
    } else {
      cb(null);
    }
  });
}

export async function getStoresByCategory(category: string): Promise<Store[]> {
  try {
    const q = query(
      collection(db, 'stores'),
      where('tags', 'array-contains', category)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Store));
  } catch (error) {
    console.error('Error fetching stores by category:', error);
    return [];
  }
}

// ============= Products =============

export async function getProductsByStore(storeId: string): Promise<Product[]> {
  try {
    const q = query(
      collection(db, 'products'),
      where('storeId', '==', storeId)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
  } catch (error) {
    console.error('Error fetching products by store:', error);
    return [];
  }
}

export async function getProductsByCategory(category: string): Promise<Product[]> {
  try {
    const q = query(
      collection(db, 'products'),
      where('category', '==', category),
      where('stock', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
  } catch (error) {
    console.error('Error fetching products by category:', error);
    return [];
  }
}

export async function searchProducts(searchTerm: string): Promise<Product[]> {
  try {
    const snapshot = await getDocs(
      query(collection(db, 'products'), where('stock', '==', true), limit(200))
    );
    const all = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Product));
    const term = searchTerm.toLowerCase();
    return all.filter(p =>
      p.name.toLowerCase().includes(term) ||
      p.description?.toLowerCase().includes(term) ||
      p.category?.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error('Error searching products:', error);
    return [];
  }
}

export async function searchStores(searchTerm: string): Promise<Store[]> {
  try {
    const snapshot = await getDocs(collection(db, 'stores'));
    const all = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Store));
    const term = searchTerm.toLowerCase();
    return all.filter(s =>
      s.name.toLowerCase().includes(term) ||
      s.tags?.some(t => t.toLowerCase().includes(term))
    );
  } catch (error) {
    console.error('Error searching stores:', error);
    return [];
  }
}

// ============= Geospatial =============

export async function getNearbyStores(
  userLat: number,
  userLng: number,
  radiusKm: number = 10
): Promise<(Store & { distance: number; time: string })[]> {
  try {
    const stores = await getStores();
    return stores
      .map(store => {
        const distance = store.location
          ? calculateDistance(userLat, userLng, store.location.lat, store.location.lng)
          : 999;
        const time = Math.ceil(5 + distance * 2);
        return { ...store, distance: parseFloat(distance.toFixed(1)), time: `${time} min` };
      })
      .filter(s => s.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
  } catch (error) {
    console.error('Error fetching nearby stores:', error);
    return [];
  }
}

export function getAllStores(): Promise<Store[]> {
  return getStores([orderBy('rating', 'desc')]);
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg: number) {
  return deg * (Math.PI / 180);
}
