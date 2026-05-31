/**
 * FIRESTORE REPOSITORY - PAGINATION & OPTIMIZATION
 * Handles large-scale product queries with pagination, caching, and efficient filtering
 */

import { db } from './firebase';
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  getDoc,
  doc,
  QueryConstraint,
  DocumentSnapshot,
  Query,
} from 'firebase/firestore';
import { Store, Product } from '../types';

// ────────────────────────────────────────────────────────────────
// PAGINATION CONSTANTS
// ────────────────────────────────────────────────────────────────
const PRODUCTS_PER_PAGE = 20;
const STORES_PER_PAGE = 10;
const SEARCH_RESULTS_LIMIT = 100;

// ────────────────────────────────────────────────────────────────
// CACHE LAYER (Simple in-memory cache)
// ────────────────────────────────────────────────────────────────
interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number; // milliseconds
}

const cache = new Map<string, CacheEntry>();

function getCacheKey(...parts: string[]): string {
  return parts.join('::');
}

function getFromCache(key: string): any | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > entry.ttl) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key: string, data: any, ttl: number = 5 * 60 * 1000): void {
  cache.set(key, { data, timestamp: Date.now(), ttl });
}

function clearCache(pattern?: string): void {
  if (!pattern) {
    cache.clear();
  } else {
    for (const key of cache.keys()) {
      if (key.includes(pattern)) {
        cache.delete(key);
      }
    }
  }
}

// ────────────────────────────────────────────────────────────────
// STORE QUERIES
// ────────────────────────────────────────────────────────────────

export async function getStores(constraints: QueryConstraint[] = []): Promise<Store[]> {
  try {
    const q = query(collection(db, 'stores'), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Store));
  } catch (error) {
    console.error('Error fetching stores:', error);
    return [];
  }
}

export async function getStoreById(storeId: string): Promise<Store | null> {
  try {
    const cacheKey = getCacheKey('store', storeId);
    const cached = getFromCache(cacheKey);
    if (cached) return cached;

    const docSnap = await getDoc(doc(db, 'stores', storeId));
    if (docSnap.exists()) {
      const store = { id: docSnap.id, ...docSnap.data() } as Store;
      setCache(cacheKey, store, 10 * 60 * 1000); // 10 min cache
      return store;
    }
    return null;
  } catch (error) {
    console.error('Error fetching store:', error);
    return null;
  }
}

export async function getNearbyStores(
  userLat: number,
  userLng: number,
  radiusKm: number = 10
): Promise<(Store & { distance: number; time: string })[]> {
  try {
    const stores = await getStores();
    
    // Haversine formula for distance calculation
    const calculateDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
      const R = 6371; // Earth's radius in km
      const dLat = ((lat2 - lat1) * Math.PI) / 180;
      const dLng = ((lng2 - lng1) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
          Math.cos((lat2 * Math.PI) / 180) *
          Math.sin(dLng / 2) *
          Math.sin(dLng / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    return stores
      .map(store => {
        const distance = calculateDistance(
          userLat,
          userLng,
          store.location?.lat || 0,
          store.location?.lng || 0
        );
        const time = `${Math.max(5, Math.round(5 + distance * 2))} min`;
        return { ...store, distance, time };
      })
      .filter(store => store.distance <= radiusKm)
      .sort((a, b) => a.distance - b.distance);
  } catch (error) {
    console.error('Error fetching nearby stores:', error);
    return [];
  }
}

export async function getStoresByCategory(category: string): Promise<Store[]> {
  try {
    const cacheKey = getCacheKey('storesByCategory', category);
    const cached = getFromCache(cacheKey);
    if (cached) return cached;

    const stores = await getStores();
    const filtered = stores.filter(store =>
      store.tags && store.tags.includes(category)
    );
    setCache(cacheKey, filtered, 10 * 60 * 1000);
    return filtered;
  } catch (error) {
    console.error('Error fetching stores by category:', error);
    return [];
  }
}

// ────────────────────────────────────────────────────────────────
// PRODUCT QUERIES WITH PAGINATION
// ────────────────────────────────────────────────────────────────

export async function getProductsByCategory(
  category: string,
  pageNum: number = 1
): Promise<{ products: Product[]; hasMore: boolean; total: number }> {
  try {
    const cacheKey = getCacheKey('productsByCategory', category, pageNum.toString());
    const cached = getFromCache(cacheKey);
    if (cached) return cached;

    // Get total count (cached separately)
    const countKey = getCacheKey('productsCategoryCount', category);
    let total = getFromCache(countKey);
    if (!total) {
      const countSnapshot = await getDocs(
        query(
          collection(db, 'products'),
          where('category', '==', category),
          where('stock', '==', true)
        )
      );
      total = countSnapshot.size;
      setCache(countKey, total, 30 * 60 * 1000); // 30 min cache
    }

    const offset = (pageNum - 1) * PRODUCTS_PER_PAGE;

    let snapshot;
    try {
      // Try with ordering (requires composite index)
      const q = query(
        collection(db, 'products'),
        where('category', '==', category),
        where('stock', '==', true),
        orderBy('createdAt', 'desc'),
        limit(PRODUCTS_PER_PAGE + 1)
      );
      snapshot = await getDocs(q);
    } catch {
      // Fallback: no ordering — works without composite index
      const q = query(
        collection(db, 'products'),
        where('category', '==', category),
        where('stock', '==', true),
        limit(PRODUCTS_PER_PAGE + 1)
      );
      snapshot = await getDocs(q);
    }

    const products = snapshot.docs
      .slice(0, PRODUCTS_PER_PAGE)
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as Product));

    const hasMore = snapshot.docs.length > PRODUCTS_PER_PAGE;
    const result = { products, hasMore, total };
    setCache(cacheKey, result, 5 * 60 * 1000);
    return result;
  } catch (error) {
    console.error('Error fetching products by category:', error);
    return { products: [], hasMore: false, total: 0 };
  }
}

export async function getProductsByStore(
  storeId: string,
  pageNum: number = 1
): Promise<{ products: Product[]; hasMore: boolean; total: number }> {
  try {
    const cacheKey = getCacheKey('productsByStore', storeId, pageNum.toString());
    const cached = getFromCache(cacheKey);
    if (cached) return cached;

    // Get total count
    const countKey = getCacheKey('productsStoreCount', storeId);
    let total = getFromCache(countKey);
    if (!total) {
      const countSnapshot = await getDocs(
        query(collection(db, 'products'), where('storeId', '==', storeId))
      );
      total = countSnapshot.size;
      setCache(countKey, total, 30 * 60 * 1000);
    }

    let snapshot;
    try {
      const q = query(
        collection(db, 'products'),
        where('storeId', '==', storeId),
        orderBy('createdAt', 'desc'),
        limit(PRODUCTS_PER_PAGE + 1)
      );
      snapshot = await getDocs(q);
    } catch {
      const q = query(
        collection(db, 'products'),
        where('storeId', '==', storeId),
        limit(PRODUCTS_PER_PAGE + 1)
      );
      snapshot = await getDocs(q);
    }
    const products = snapshot.docs
      .slice(0, PRODUCTS_PER_PAGE)
      .map(doc => ({
        id: doc.id,
        ...doc.data(),
      } as Product));

    const hasMore = snapshot.docs.length > PRODUCTS_PER_PAGE;
    const result = { products, hasMore, total };
    setCache(cacheKey, result, 5 * 60 * 1000);
    return result;
  } catch (error) {
    console.error('Error fetching products by store:', error);
    return { products: [], hasMore: false, total: 0 };
  }
}

// ────────────────────────────────────────────────────────────────
// SEARCH WITH PAGINATION
// ────────────────────────────────────────────────────────────────

export async function searchProducts(
  searchTerm: string,
  pageNum: number = 1
): Promise<{ products: Product[]; hasMore: boolean; total: number }> {
  try {
    if (!searchTerm || searchTerm.length < 2) {
      return { products: [], hasMore: false, total: 0 };
    }

    const cacheKey = getCacheKey('searchProducts', searchTerm, pageNum.toString());
    const cached = getFromCache(cacheKey);
    if (cached) return cached;

    // Fetch first batch of products (in-stock only)
    const q = query(
      collection(db, 'products'),
      where('stock', '==', true),
      limit(SEARCH_RESULTS_LIMIT)
    );

    const snapshot = await getDocs(q);
    const allProducts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    } as Product));

    // Client-side filtering (more flexible than Firestore queries)
    const searchLower = searchTerm.toLowerCase();
    const filtered = allProducts.filter(p => {
      const name = (p.name || '').toLowerCase();
      const description = (p.description || '').toLowerCase();
      const category = (p.category || '').toLowerCase();
      return (
        name.includes(searchLower) ||
        description.includes(searchLower) ||
        category.includes(searchLower)
      );
    });

    // Apply pagination on filtered results
    const offset = (pageNum - 1) * PRODUCTS_PER_PAGE;
    const products = filtered.slice(offset, offset + PRODUCTS_PER_PAGE);
    const hasMore = filtered.length > offset + PRODUCTS_PER_PAGE;
    const total = filtered.length;

    const result = { products, hasMore, total };
    setCache(cacheKey, result, 3 * 60 * 1000); // 3 min cache for search
    return result;
  } catch (error) {
    console.error('Error searching products:', error);
    return { products: [], hasMore: false, total: 0 };
  }
}

export async function searchStores(
  searchTerm: string,
  pageNum: number = 1
): Promise<{ stores: Store[]; hasMore: boolean; total: number }> {
  try {
    if (!searchTerm || searchTerm.length < 2) {
      return { stores: [], hasMore: false, total: 0 };
    }

    const stores = await getStores();
    const searchLower = searchTerm.toLowerCase();

    const filtered = stores.filter(s => {
      const name = (s.name || '').toLowerCase();
      const tags = (s.tags || []).map(t => t.toLowerCase()).join(' ');
      return name.includes(searchLower) || tags.includes(searchLower);
    });

    const offset = (pageNum - 1) * STORES_PER_PAGE;
    const result = filtered.slice(offset, offset + STORES_PER_PAGE);
    const hasMore = filtered.length > offset + STORES_PER_PAGE;
    const total = filtered.length;

    return { stores: result, hasMore, total };
  } catch (error) {
    console.error('Error searching stores:', error);
    return { stores: [], hasMore: false, total: 0 };
  }
}

// ────────────────────────────────────────────────────────────────
// UTILITY FUNCTIONS
// ────────────────────────────────────────────────────────────────

export function invalidateCache(pattern?: string): void {
  clearCache(pattern);
}

export async function getCategories(): Promise<string[]> {
  try {
    const cacheKey = getCacheKey('categories');
    const cached = getFromCache(cacheKey);
    if (cached) return cached;

    const snapshot = await getDocs(collection(db, 'categories'));
    const categories = snapshot.docs
      .map(doc => doc.data().name)
      .sort();
    setCache(cacheKey, categories, 60 * 60 * 1000); // 1 hour cache
    return categories;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export async function getProductById(productId: string): Promise<Product | null> {
  try {
    const cacheKey = getCacheKey('product', productId);
    const cached = getFromCache(cacheKey);
    if (cached) return cached;

    const docSnap = await getDoc(doc(db, 'products', productId));
    if (docSnap.exists()) {
      const product = { id: docSnap.id, ...docSnap.data() } as Product;
      setCache(cacheKey, product, 10 * 60 * 1000);
      return product;
    }
    return null;
  } catch (error) {
    console.error('Error fetching product:', error);
    return null;
  }
}
