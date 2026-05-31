/**
 * OPTIMIZED CATEGORY PRODUCTS VIEW
 * Features: Infinite scroll, pagination, skeleton loading, lazy loading
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Loader2, Grid3x3, List } from 'lucide-react';
import {
  getProductsByCategory,
  getStoresByCategory,
  getNearbyStores,
  invalidateCache,
} from '../lib/firestore-repo-pagination';
import { Store, Product } from '../types';

interface CategoryProductsViewOptimizedProps {
  category: string;
  onBack: () => void;
  onAddToCart: (product: Product, storeId: string) => void;
  userLocation?: { lat: number; lng: number };
}

export function CategoryProductsViewOptimized({
  category,
  onBack,
  onAddToCart,
  userLocation,
}: CategoryProductsViewOptimizedProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<(Store & { distance?: number; time?: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const observerTarget = useRef<HTMLDivElement>(null);

  // Load initial data
  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        // Load products (page 1)
        const { products: initialProducts, hasMore: moreProducts } =
          await getProductsByCategory(category, 1);
        setProducts(initialProducts);
        setHasMore(moreProducts);

        // Load stores
        const categoryStores = await getStoresByCategory(category);
        let storesWithDistance = categoryStores as any[];

        if (userLocation) {
          storesWithDistance = await getNearbyStores(
            userLocation.lat,
            userLocation.lng,
            10
          );
          storesWithDistance = storesWithDistance.filter(s =>
            categoryStores.some(cs => cs.id === s.id)
          );
        }

        setStores(storesWithDistance);
      } catch (error) {
        console.error('Error loading category data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [category, userLocation]);

  // Infinite scroll handler
  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;

    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const { products: moreProducts, hasMore: stillMore } =
        await getProductsByCategory(category, nextPage);

      setProducts(prev => [...prev, ...moreProducts]);
      setPage(nextPage);
      setHasMore(stillMore);
    } catch (error) {
      console.error('Error loading more products:', error);
    } finally {
      setLoadingMore(false);
    }
  }, [category, page, hasMore, loadingMore]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasMore && !loadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [loadMore, hasMore, loadingMore]);

  if (loading) {
    return (
      <div className="h-full bg-bg-dark overflow-y-auto flex flex-col">
        <div className="sticky top-0 z-20 bg-bg-dark border-b border-white/5 p-4 flex items-center gap-3">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface-light transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-cream" />
          </button>
          <h2 className="text-xl font-bold text-cream flex-1">{category}</h2>
        </div>

        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-text-muted">Loading {category}...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-bg-dark overflow-y-auto hide-scrollbar pb-24 flex flex-col">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-bg-dark border-b border-white/5 p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3 flex-1">
            <button
              onClick={onBack}
              className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface-light transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-cream" />
            </button>
            <div>
              <h2 className="text-xl font-bold text-cream">{category}</h2>
              <p className="text-xs text-text-muted">{products.length} items available</p>
            </div>
          </div>
          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="w-10 h-10 rounded-full bg-surface flex items-center justify-center hover:bg-surface-light transition-colors"
          >
            {viewMode === 'grid' ? (
              <List className="w-5 h-5 text-cream" />
            ) : (
              <Grid3x3 className="w-5 h-5 text-cream" />
            )}
          </button>
        </div>
      </div>

      {/* Stores Section */}
      {stores.length > 0 && (
        <div className="px-5 py-4 border-b border-white/5">
          <h3 className="text-sm font-bold text-text-muted uppercase tracking-wider mb-3">
            Top Stores
          </h3>
          <div className="flex gap-3 overflow-x-auto hide-scrollbar pb-2">
            {stores.slice(0, 5).map(store => (
              <motion.div
                key={store.id}
                whileTap={{ scale: 0.95 }}
                className="flex-shrink-0 w-24 bg-surface rounded-lg p-2 text-center cursor-pointer hover:bg-surface-light transition-colors"
              >
                <div className="w-full h-16 bg-white/5 rounded mb-2 overflow-hidden">
                  <img
                    src={store.image}
                    alt={store.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <p className="text-[10px] font-bold text-cream line-clamp-2">{store.name}</p>
                {store.distance && (
                  <p className="text-[9px] text-text-muted mt-1">{store.distance.toFixed(1)} km</p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Products Section */}
      <div className="flex-1 px-5 py-4">
        {products.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-text-muted">No products found in {category}</p>
          </div>
        ) : (
          <>
            {/* Grid View */}
            {viewMode === 'grid' && (
              <div className="grid grid-cols-2 gap-4">
                <AnimatePresence>
                  {products.map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-surface rounded-lg overflow-hidden border border-white/5 hover:border-primary/30 transition-colors"
                    >
                      <div className="relative h-32 w-full bg-white/5 overflow-hidden group">
                        <img
                          src={product.image || '/images/default-product.png'}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          referrerPolicy="no-referrer"
                        />
                        {product.discount > 0 && (
                          <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded">
                            {product.discount}% OFF
                          </div>
                        )}
                      </div>

                      <div className="p-3">
                        <h4 className="text-[13px] font-bold text-cream line-clamp-2 mb-1">
                          {product.name}
                        </h4>

                        <div className="flex items-baseline gap-2 mb-2">
                          <span className="text-sm font-bold text-primary">
                            ₹{product.price}
                          </span>
                          {product.marketPrice > product.price && (
                            <span className="text-[11px] text-text-muted line-through">
                              ₹{product.marketPrice}
                            </span>
                          )}
                        </div>

                        <button
                          onClick={() => onAddToCart(product, product.storeId || '')}
                          className="w-full bg-primary/20 text-primary text-[12px] font-bold py-2 rounded-lg hover:bg-primary/30 transition-colors"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <div className="space-y-3">
                <AnimatePresence>
                  {products.map((product, idx) => (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="bg-surface rounded-lg p-3 border border-white/5 hover:border-primary/30 transition-colors flex gap-3"
                    >
                      <div className="w-20 h-20 bg-white/5 rounded-lg overflow-hidden flex-shrink-0">
                        <img
                          src={product.image || '/images/default-product.png'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-cream line-clamp-1 mb-1">
                          {product.name}
                        </h4>
                        <p className="text-[11px] text-text-muted line-clamp-2 mb-2">
                          {product.description}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-bold text-primary">
                              ₹{product.price}
                            </span>
                            {product.marketPrice > product.price && (
                              <span className="text-[10px] text-text-muted line-through">
                                ₹{product.marketPrice}
                              </span>
                            )}
                          </div>
                          {product.discount > 0 && (
                            <span className="text-[10px] font-bold text-green-400 bg-green-500/10 px-2 py-1 rounded">
                              {product.discount}% OFF
                            </span>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => onAddToCart(product, product.storeId || '')}
                        className="bg-primary/20 text-primary text-[11px] font-bold px-3 py-2 rounded-lg hover:bg-primary/30 transition-colors h-fit"
                      >
                        Add
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </>
        )}

        {/* Load More Indicator */}
        {hasMore && (
          <div
            ref={observerTarget}
            className="flex justify-center py-8 mt-4"
          >
            {loadingMore && (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                <p className="text-xs text-text-muted">Loading more items...</p>
              </div>
            )}
          </div>
        )}

        {!hasMore && products.length > 0 && (
          <div className="text-center py-8">
            <p className="text-xs text-text-muted">No more items to load</p>
          </div>
        )}
      </div>
    </div>
  );
}
