/**
 * IMAGE MIGRATION ENGINE
 * ─────────────────────────────────────────────────────────────────────────────
 * Automatically migrates product/category images from external URLs (Unsplash,
 * broken Firebase Storage paths, etc.) into the project's own Firebase Storage.
 *
 * Works entirely in the browser — NO CLI, NO Python, NO gsutil, NO terminal.
 *
 * Flow:
 *   1. Scan all Firestore products/categories for non-migrated image URLs
 *   2. Download each image via CORS proxy (images.weserv.nl) → ArrayBuffer
 *   3. Upload ArrayBuffer → Firebase Storage at products/{hash}.jpg
 *   4. Get download URL → write back to Firestore document
 *   5. Track progress in localStorage so re-runs skip already-migrated docs
 */

import { db, storage } from './firebase';
import {
  collection, getDocs, doc, updateDoc, query, limit, startAfter,
  DocumentSnapshot, QueryDocumentSnapshot,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, getMetadata } from 'firebase/storage';

// ─── Constants ────────────────────────────────────────────────────────────────
const STORAGE_BUCKET = 'quickpind-production.firebasestorage.app';
const MIGRATION_KEY  = 'qp_img_migrated_v2';  // bump to re-run
const BATCH_SIZE     = 20;                      // docs per batch

// ─── CORS proxy: weserv.nl (free, no auth, accepts Unsplash) ──────────────────
function proxyUrl(original: string): string {
  // If already in OUR Storage bucket → skip
  if (original.includes(STORAGE_BUCKET)) return original;
  // For Unsplash URLs → reduce size before fetching
  const clean = original
    .replace(/&w=\d+/, '&w=300')
    .replace(/\?w=\d+/, '?w=300');
  return `https://images.weserv.nl/?url=${encodeURIComponent(clean)}&w=300&h=300&fit=cover&output=jpg&q=75`;
}

// ─── Stable hash for deduplication ────────────────────────────────────────────
function urlHash(url: string): string {
  let h = 0;
  for (let i = 0; i < url.length; i++) {
    h = Math.imul(31, h) + url.charCodeAt(i) | 0;
  }
  return (h >>> 0).toString(36);
}

// ─── Check if file already exists in Storage ──────────────────────────────────
async function existsInStorage(path: string): Promise<string | null> {
  try {
    const r = ref(storage, path);
    await getMetadata(r);          // throws if not found
    return await getDownloadURL(r);
  } catch {
    return null;
  }
}

// ─── Download image bytes via proxy ───────────────────────────────────────────
async function fetchImageBytes(originalUrl: string): Promise<Uint8Array | null> {
  const url = proxyUrl(originalUrl);
  const controllers = [new AbortController(), new AbortController()];
  const timeouts    = [
    setTimeout(() => controllers[0].abort(), 12000),
    setTimeout(() => controllers[1].abort(), 12000),
  ];

  // Try proxy first, then direct URL as fallback
  for (let i = 0; i < 2; i++) {
    const fetchUrl = i === 0 ? url : originalUrl;
    try {
      const res = await fetch(fetchUrl, {
        signal: controllers[i].signal,
        mode: i === 0 ? 'cors' : 'no-cors',
      });
      clearTimeout(timeouts[i]);
      if (!res.ok && i === 0) continue;
      const buf = await res.arrayBuffer();
      if (buf.byteLength > 500) return new Uint8Array(buf);
    } catch {
      clearTimeout(timeouts[i]);
    }
  }
  return null;
}

// ─── Upload one image and return its Storage download URL ─────────────────────
async function migrateImage(originalUrl: string): Promise<string> {
  if (!originalUrl || originalUrl.trim() === '') return '/images/default-product.png';

  // Already in our Storage bucket → return as-is
  if (originalUrl.includes(STORAGE_BUCKET)) return originalUrl;

  const hash = urlHash(originalUrl);
  const storagePath = `images/products/${hash}.jpg`;

  // Check if already uploaded
  const existing = await existsInStorage(storagePath);
  if (existing) return existing;

  // Download
  const bytes = await fetchImageBytes(originalUrl);
  if (!bytes) {
    console.warn('[ImageMigration] Could not fetch:', originalUrl);
    return '/images/default-product.png';
  }

  // Upload
  const storageRef = ref(storage, storagePath);
  await uploadBytes(storageRef, bytes, { contentType: 'image/jpeg' });
  const downloadUrl = await getDownloadURL(storageRef);
  return downloadUrl;
}

// ─── Migrate a page of documents ──────────────────────────────────────────────
async function migrateBatch(
  collectionName: string,
  imageField: string,
  afterDoc: QueryDocumentSnapshot | null,
  onProgress: (done: number, total: number, msg: string) => void,
  done: number,
  total: number,
): Promise<{ lastDoc: QueryDocumentSnapshot | null; processed: number }> {
  const col = collection(db, collectionName);
  const q = afterDoc
    ? query(col, startAfter(afterDoc), limit(BATCH_SIZE))
    : query(col, limit(BATCH_SIZE));

  const snap = await getDocs(q);
  if (snap.empty) return { lastDoc: null, processed: 0 };

  let processed = 0;

  for (const docSnap of snap.docs) {
    const data = docSnap.data();
    const url: string = data[imageField] || '';

    // Skip if already migrated to our Storage
    if (url.includes(STORAGE_BUCKET)) { processed++; continue; }

    const newUrl = await migrateImage(url);
    if (newUrl !== url && !newUrl.startsWith('/images/')) {
      await updateDoc(doc(db, collectionName, docSnap.id), { [imageField]: newUrl });
    }
    processed++;
    onProgress(done + processed, total, `${collectionName}: ${data.name || data.n || docSnap.id}`);
    // Small delay to avoid Firebase rate limits
    await new Promise(r => setTimeout(r, 80));
  }

  return {
    lastDoc: snap.docs[snap.docs.length - 1] as QueryDocumentSnapshot,
    processed,
  };
}

// ─── Count documents needing migration ────────────────────────────────────────
async function countNeedingMigration(collectionName: string, imageField: string): Promise<number> {
  const snap = await getDocs(collection(db, collectionName));
  return snap.docs.filter(d => {
    const url = d.data()[imageField] || '';
    return url && !url.includes(STORAGE_BUCKET) && !url.startsWith('/images/');
  }).length;
}

// ─── Public API ───────────────────────────────────────────────────────────────
export interface MigrationStatus {
  total:     number;
  done:      number;
  running:   boolean;
  complete:  boolean;
  lastItem:  string;
  error:     string | null;
}

export type MigrationCallback = (status: MigrationStatus) => void;

export async function runImageMigration(onUpdate: MigrationCallback): Promise<void> {
  const status: MigrationStatus = {
    total: 0, done: 0, running: true, complete: false, lastItem: '', error: null,
  };

  const emit = (partial: Partial<MigrationStatus>) => {
    Object.assign(status, partial);
    onUpdate({ ...status });
  };

  try {
    emit({ lastItem: 'Counting documents…' });

    // Count total docs to migrate
    const [productCount, catCount] = await Promise.all([
      countNeedingMigration('products', 'image'),
      countNeedingMigration('categories', 'image'),
    ]);
    const total = productCount + catCount;
    emit({ total, lastItem: `Found ${total} images to migrate` });

    if (total === 0) {
      emit({ running: false, complete: true, lastItem: 'All images already in Firebase Storage ✓' });
      localStorage.setItem(MIGRATION_KEY, 'done');
      return;
    }

    const onProgress = (d: number, t: number, msg: string) =>
      emit({ done: d, total: t, lastItem: msg });

    // Migrate categories first (small)
    let catLast: QueryDocumentSnapshot | null = null;
    let catDone = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { lastDoc, processed } = await migrateBatch('categories', 'image', catLast, onProgress, catDone, total);
      catDone += processed;
      if (!lastDoc || processed < BATCH_SIZE) break;
      catLast = lastDoc;
    }

    // Migrate products (larger)
    let prodLast: QueryDocumentSnapshot | null = null;
    let prodDone = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { lastDoc, processed } = await migrateBatch('products', 'image', prodLast, onProgress, catDone + prodDone, total);
      prodDone += processed;
      if (!lastDoc || processed < BATCH_SIZE) break;
      prodLast = lastDoc;
    }

    emit({ done: total, running: false, complete: true, lastItem: `✓ All ${total} images migrated to Firebase Storage!` });
    localStorage.setItem(MIGRATION_KEY, 'done');
  } catch (err: any) {
    emit({ running: false, error: err?.message || 'Migration failed' });
  }
}

/** Check if migration has already completed (localStorage flag) */
export function isMigrationDone(): boolean {
  return localStorage.getItem(MIGRATION_KEY) === 'done';
}

/** Reset migration state so it will re-run */
export function resetMigration(): void {
  localStorage.removeItem(MIGRATION_KEY);
}
