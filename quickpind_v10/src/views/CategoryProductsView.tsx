import { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, SlidersHorizontal, Check, Plus, Minus, Loader2, X, Package } from 'lucide-react';
import { getProductsByCategory } from '../lib/firestore-repo-pagination';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { SmartImage } from '../components/SmartImage';

const SORTS = [
  { val:'default',    label:'Relevance' },
  { val:'price_asc',  label:'Price: Low → High' },
  { val:'price_desc', label:'Price: High → Low' },
  { val:'discount',   label:'Biggest Discount' },
] as const;
type SortVal = typeof SORTS[number]['val'];

function ProductCard({ p, index }: { p: Product; index: number }) {
  const { items, addToCart, updateQuantity } = useCart();
  const qty = items.find(it => it.id === p.id)?.quantity || 0;

  return (
    <motion.div
      initial={{ opacity:0, y:14 }}
      animate={{ opacity:1, y:0 }}
      transition={{ delay: Math.min(index*0.03, 0.35), type:'spring', stiffness:240, damping:24 }}
      className="bg-white rounded-[16px] overflow-hidden flex flex-col"
      style={{ boxShadow:'0 1px 3px rgba(0,0,0,0.07), 0 4px 12px rgba(0,0,0,0.04)', border:'1px solid #f0f0f0' }}
    >
      {/* Image container */}
      <div className="relative" style={{ height: 152, background:'#f9f9f9' }}>
        <SmartImage
          src={p.image} alt={p.name} category={p.category}
          className="absolute inset-0 w-full h-full"
          fit="contain"
        />
        {/* Discount badge */}
        {(p.discount||0) > 0 && (
          <div className="absolute top-2 left-2 bg-[#0c831f] text-white text-[10px] font-black px-2 py-0.5 rounded-full leading-tight">
            {p.discount}% OFF
          </div>
        )}
        {/* Veg/non-veg dot */}
        <div className={`absolute top-2 right-2 w-[14px] h-[14px] rounded-[3px] border-[1.5px] flex items-center justify-center bg-white ${p.isVeg === false ? 'border-[#d32f2f]' : 'border-[#0c831f]'}`}>
          <div className={`w-[7px] h-[7px] rounded-full ${p.isVeg === false ? 'bg-[#d32f2f]' : 'bg-[#0c831f]'}`} />
        </div>
      </div>

      {/* Text + CTA */}
      <div className="px-3 pt-2 pb-3 flex flex-col flex-1">
        <p className="text-[11px] text-[#afafaf] font-medium truncate leading-tight">{p.description}</p>
        <p className="text-[13px] font-bold text-[#1c1c1c] leading-snug mt-0.5 line-clamp-2 flex-1">{p.name}</p>

        <div className="flex items-center justify-between mt-2.5">
          <div>
            <span className="text-[15px] font-black text-[#1c1c1c]">₹{p.price}</span>
            {p.marketPrice > p.price && (
              <span className="text-[10.5px] text-[#afafaf] line-through ml-1.5">₹{p.marketPrice}</span>
            )}
          </div>

          {qty === 0 ? (
            <motion.button whileTap={{ scale:0.82 }}
              onClick={() => p.storeId && addToCart(p, p.storeId)}
              className="w-9 h-9 rounded-[11px] border-2 border-[#0c831f] bg-white flex items-center justify-center"
              style={{ boxShadow:'0 2px 8px rgba(12,131,31,0.2)' }}>
              <Plus className="w-4.5 h-4.5 text-[#0c831f]" strokeWidth={2.8} />
            </motion.button>
          ) : (
            <div className="flex items-center rounded-[11px] overflow-hidden"
              style={{ background:'linear-gradient(135deg,#0c831f,#0ea829)' }}>
              <button onClick={() => updateQuantity(p.id, qty-1)}
                className="w-8 h-8 flex items-center justify-center">
                <Minus className="w-3.5 h-3.5 text-white" strokeWidth={2.8} />
              </button>
              <span className="text-[13px] font-black text-white w-5 text-center">{qty}</span>
              <button onClick={() => updateQuantity(p.id, qty+1)}
                className="w-8 h-8 flex items-center justify-center">
                <Plus className="w-3.5 h-3.5 text-white" strokeWidth={2.8} />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function CategoryProductsView({ category, onBack }: {
  category: string; onBack: () => void;
  onAddToCart?: (p: Product, s: string) => void;
  userLocation?: { lat: number; lng: number };
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading]   = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore]   = useState(false);
  const [page, setPage]         = useState(1);
  const [total, setTotal]       = useState(0);
  const [sort, setSort]         = useState<SortVal>('default');
  const [showSort, setShowSort] = useState(false);
  const sentinel                = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true); setProducts([]); setPage(1);
    getProductsByCategory(category, 1)
      .then(({ products:p, hasMore:m, total:t }) => { setProducts(p); setHasMore(m); setTotal(t); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [category]);

  const loadMore = useCallback(async () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    try {
      const n = page + 1;
      const { products:more, hasMore:still } = await getProductsByCategory(category, n);
      setProducts(prev => [...prev, ...more]);
      setHasMore(still); setPage(n);
    } catch {} finally { setLoadingMore(false); }
  }, [category, page, hasMore, loadingMore]);

  useEffect(() => {
    const ob = new IntersectionObserver(es => { if (es[0].isIntersecting) loadMore(); }, { threshold:0.1 });
    if (sentinel.current) ob.observe(sentinel.current);
    return () => ob.disconnect();
  }, [loadMore]);

  const sorted = [...products].sort((a,b) => {
    if (sort==='price_asc')  return a.price-b.price;
    if (sort==='price_desc') return b.price-a.price;
    if (sort==='discount')   return (b.discount||0)-(a.discount||0);
    return 0;
  });

  return (
    <div className="h-full bg-[#f0f2f5] flex flex-col">
      {/* Sticky header */}
      <div className="bg-white sticky top-0 z-30"
        style={{ boxShadow:'0 1px 0 #e6e6e6, 0 2px 8px rgba(0,0,0,0.04)' }}>
        <div className="px-4 pt-4 pb-3 flex items-center gap-3">
          <motion.button whileTap={{ scale:0.88 }} onClick={onBack}
            className="w-9 h-9 rounded-full bg-[#f0f2f5] flex items-center justify-center border border-[#e6e6e6]">
            <ChevronLeft className="w-5 h-5 text-[#1c1c1c]" />
          </motion.button>
          <div className="flex-1 min-w-0">
            <h1 className="text-[18px] font-black text-[#1c1c1c] truncate leading-tight">{category}</h1>
            {!loading && <p className="text-[12px] font-semibold text-[#0c831f]">{total} products</p>}
          </div>
          <button onClick={() => setShowSort(v => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-[10px] border border-[#e6e6e6] bg-white text-[12.5px] font-bold text-[#3a3a3a]">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Sort
          </button>
        </div>
      </div>

      {/* Sort bottom sheet */}
      <AnimatePresence>
        {showSort && (
          <>
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
              className="fixed inset-0 bg-black/30 z-40" onClick={() => setShowSort(false)} />
            <motion.div initial={{ y:'100%' }} animate={{ y:0 }} exit={{ y:'100%' }}
              transition={{ type:'spring', stiffness:320, damping:32 }}
              className="fixed bottom-0 inset-x-0 bg-white rounded-t-[24px] z-50"
              style={{ maxWidth:430, margin:'0 auto' }}>
              <div className="px-5 pt-5 pb-2 flex items-center justify-between">
                <h3 className="text-[16px] font-black text-[#1c1c1c]">Sort by</h3>
                <button onClick={() => setShowSort(false)}>
                  <X className="w-5 h-5 text-[#717171]" />
                </button>
              </div>
              {SORTS.map(s => (
                <button key={s.val} onClick={() => { setSort(s.val); setShowSort(false); }}
                  className="w-full flex items-center justify-between px-5 py-4 border-t border-[#f5f5f5] text-[14px] font-semibold text-[#1c1c1c]">
                  {s.label}
                  {sort===s.val && (
                    <div className="w-5 h-5 rounded-full bg-[#0c831f] flex items-center justify-center">
                      <Check className="w-3 h-3 text-white" strokeWidth={3} />
                    </div>
                  )}
                </button>
              ))}
              <div className="pb-8" />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Skeleton */}
      {loading && (
        <div className="flex-1 overflow-y-auto px-4 pt-4">
          <div className="grid grid-cols-2 gap-3">
            {[...Array(8)].map((_,i) => (
              <div key={i} className="bg-white rounded-[16px] overflow-hidden"
                style={{ boxShadow:'0 1px 3px rgba(0,0,0,0.06)', border:'1px solid #f0f0f0' }}>
                <div className="shimmer" style={{ height:152 }} />
                <div className="p-3 space-y-2">
                  <div className="h-3 rounded shimmer w-3/4" />
                  <div className="h-3.5 rounded shimmer w-full" />
                  <div className="flex items-center justify-between mt-3">
                    <div className="h-5 rounded shimmer w-14" />
                    <div className="h-9 w-9 rounded-[11px] shimmer" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      {!loading && (
        <div className="flex-1 overflow-y-auto pb-36 hide-scrollbar">
          {sorted.length === 0 ? (
            <div className="flex flex-col items-center justify-center pt-24 px-6 text-center">
              <Package className="w-14 h-14 text-[#e0e0e0] mb-3" />
              <p className="text-[17px] font-bold text-[#3a3a3a]">No products yet</p>
              <p className="text-[13px] text-[#afafaf] mt-1">Run Admin → Seed to add products</p>
            </div>
          ) : (
            <div className="px-4 pt-4 grid grid-cols-2 gap-3">
              {sorted.map((p, i) => (
                <div key={p.id}><ProductCard p={p as any} index={i} /></div>
              ))}
            </div>
          )}
          <div ref={sentinel} className="py-6 flex justify-center">
            {loadingMore && <Loader2 className="w-6 h-6 animate-spin text-[#0c831f]" />}
          </div>
        </div>
      )}
    </div>
  );
}
