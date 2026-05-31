import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { app } from './firebase';

export const storage = getStorage(app);

/** Upload a product image file → returns Firebase Storage download URL */
export async function uploadProductImage(file: File, storeId: string): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `products/${storeId}/${Date.now()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/** Upload a store image file → returns Firebase Storage download URL */
export async function uploadStoreImage(file: File, storeId: string): Promise<string> {
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `stores/${storeId}/${Date.now()}.${ext}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

/** Delete an image from Firebase Storage by its download URL */
export async function deleteImage(url: string) {
  try {
    const storageRef = ref(storage, url);
    await deleteObject(storageRef);
  } catch (e) {
    console.error('Error deleting image:', e);
  }
}

/**
 * safeImageSrc — always returns a usable URL.
 * Never blocks legitimate CDN/Firebase URLs.
 * Only falls back to default for null/empty values.
 */
export function safeImageSrc(url?: string | null): string {
  if (!url || url.trim() === '') return '/images/default-product.png';
  return url;
}

export function getImageFallback(): string {
  return '/images/default-product.png';
}

/**
 * proxyImageUrl — wraps any URL in the weserv.nl CORS proxy
 * Use this when loading external images that may have CORS restrictions
 */
export function proxyImageUrl(url: string, width = 300): string {
  if (!url) return '/images/default-product.png';
  if (url.startsWith('/')) return url;
  if (url.includes('firebasestorage.googleapis.com')) return url;
  return `https://images.weserv.nl/?url=${encodeURIComponent(url)}&w=${width}&output=jpg&q=80`;
}
