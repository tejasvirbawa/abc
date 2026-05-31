import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, Star, Clock, Info, Heart, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion } from 'motion/react';
import { getStoreById } from '../lib/firestore-repo';
import { getProductsByStore } from '../lib/firestore-repo';
import { isFavorite, toggleFavorite } from '../lib/firestore-repo-extended';
import { auth } from '../lib/firebase';
import { safeImageSrc } from '../lib/storage';
import { Store, Product } from '../types';

export function StoreView({ storeId, onBack, onGoToCart }: { storeId: string, onBack: () => void, onGoToCart: () => void }) {
  const [store, setStore] = useState<Store | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [imgError, setImgError] = useState<Record<string, boolean>>({});
  const [favorited, setFavorited] = useState(false);
  const { items, addToCart, updateQuantity, itemTotal, totalQuantity } = useCart();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [storeData, productsData] = await Promise.all([
          getStoreById(storeId),
          getProductsByStore(storeId),
        ]);
        setStore(storeData);
        setProducts(productsData);

        const uid = auth.currentUser?.uid;
        if (uid) {
          const fav = await isFavorite(uid, storeId);
          setFavorited(fav);
        }
      } catch (e) {
        console.error('StoreView load error:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [storeId]);

  const handleFavorite = useCallback(async () => {
    const uid = auth.currentUser?.uid;
    if (!uid) return;
    const result = await toggleFavorite(uid, storeId);
    setFavorited(result);
  }, [storeId]);

  const handleImgError = (id: string) => {
    setImgError(prev => ({ ...prev, [id]: true }));
  };

  if (loading) {
    return (
      <div className="h-full bg-[#0f1014] flex items-center justify-center text-cream">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="h-full bg-[#0f1014] flex flex-col items-center justify-center text-cream gap-4">
        <p>Store not found.</p>
        <button onClick={onBack} className="bg-primary px-6 py-2 rounded-full font-bold">Go Back</button>
      </div>
    );
  }

  const displayProducts = products.length > 0 ? products : (store.products || []);

  return (
    <div className="h-full bg-[#0f1014] text-cream flex flex-col relative">
      {/* Header Image */}
      <div className="relative h-[220px] shrink-0">
        <img
          src={imgError['store'] ? '/images/default-product.png' : safeImageSrc(store.image)}
          alt={store.name}
          className="w-full h-full object-cover"
          onError={() => handleImgError('store')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1014] via-[#0f1014]/40 to-black/40"></div>

        <button onClick={onBack} className="absolute top-6 left-5 w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 active:scale-90 transition-transform">
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>

        <button onClick={handleFavorite} className="absolute top-6 right-5 w-10 h-10 bg-black/40 backdrop-blur-md rounded-full flex items-center justify-center border border-white/10 active:scale-90 transition-transform">
          <Heart className={`w-5 h-5 ${favorited ? 'fill-red-500 text-red-500' : 'text-white'}`} />
        </button>
      </div>

      {/* Store Info */}
      <div className="px-5 -mt-6 relative z-10 shrink-0">
        <div className="bg-surface glass-surface p-5 rounded-[24px] border border-white/10 shadow-xl">
          <div className="flex justify-between items-start mb-2">
            <div className="flex-1 pr-2">
              <h1 className="text-2xl font-extrabold tracking-tight">{store.name}</h1>
              {store.offers && (
                <span className="inline-block mt-1 bg-primary/20 text-primary text-[11px] font-bold px-2 py-0.5 rounded-full border border-primary/30">
                  {store.offers}
                </span>
              )}
            </div>
            <div className="flex flex-col items-end gap-1">
              <div className="bg-green-500/20 text-green-400 px-2 py-1 rounded-[10px] text-[13px] font-bold flex items-center gap-1 border border-green-500/30">
                {store.rating} <Star className="w-3.5 h-3.5 fill-current" />
              </div>
              {store.isOpen === false && (
                <span className="text-[11px] text-red-400 font-bold">Closed</span>
              )}
            </div>
          </div>
          <p className="text-text-muted text-sm font-medium mb-3">{store.tags?.join(' • ')}</p>
          <div className="flex items-center gap-4 text-sm font-semibold border-t border-white/10 pt-3 text-cream">
            <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-primary" /> {store.time || '20-30 min'}</span>
            <span className="flex items-center gap-1.5"><Info className="w-4 h-4 text-text-muted" /> {store.distance ? `${store.distance} km away` : 'Nearby'}</span>
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-32 hide-scrollbar">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          Menu <Star className="w-4 h-4 fill-primary text-primary" />
        </h2>

        {displayProducts.length === 0 ? (
          <div className="text-center py-16 text-text-muted">
            <p className="text-lg font-semibold">No products listed yet</p>
            <p className="text-sm mt-1">Check back soon!</p>
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {displayProducts.map(product => {
              const cartItem = items.find(i => i.id === product.id);
              const qty = cartItem ? cartItem.quantity : 0;
              const imgSrc = imgError[product.id] ? '/images/default-product.png' : safeImageSrc(product.image);
              const isOutOfStock = product.stock === false;

              return (
                <div key={product.id} className={`flex gap-4 border-b border-white/5 pb-6 ${isOutOfStock ? 'opacity-50' : ''}`}>
                  <div className="flex-1">
                    <div className={`w-4 h-4 rounded-[4px] border flex items-center justify-center mb-1 ${product.isVeg ? 'border-green-500' : 'border-red-500'}`}>
                      <div className={`w-2 h-2 rounded-full ${product.isVeg ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    </div>
                    <h3 className="font-bold text-[16px] text-cream leading-tight mb-1">{product.name}</h3>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-bold text-[15px]">₹{product.price}</span>
                      {product.marketPrice > product.price && (
                        <span className="text-text-muted text-[13px] line-through">₹{product.marketPrice}</span>
                      )}
                      {product.discount && product.discount > 0 ? (
                        <span className="text-green-400 text-[12px] font-bold">{product.discount}% OFF</span>
                      ) : null}
                    </div>
                    <p className="text-text-muted text-[13px] leading-relaxed line-clamp-2">{product.description}</p>
                  </div>
                  <div className="relative w-[110px] h-[110px] shrink-0">
                    <img
                      src={imgSrc}
                      className="w-full h-full object-cover rounded-[16px]"
                      alt={product.name}
                      onError={() => handleImgError(product.id)}
                    />
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-full max-w-[90px]">
                      {isOutOfStock ? (
                        <div className="w-full bg-surface-light text-text-muted font-bold text-[13px] py-1.5 rounded-[12px] text-center border border-white/10">
                          Out of stock
                        </div>
                      ) : qty === 0 ? (
                        <button
                          onClick={() => addToCart(product, store.id)}
                          className="w-full bg-cream text-bg-dark font-extrabold text-[15px] py-1.5 rounded-[12px] shadow-lg border border-white/20 active:scale-95 transition-transform"
                        >
                          ADD
                        </button>
                      ) : (
                        <div className="w-full bg-cream text-bg-dark font-extrabold py-1.5 rounded-[12px] shadow-lg flex items-center justify-between px-3 border border-white/20">
                          <button onClick={() => updateQuantity(product.id, qty - 1)} className="text-xl leading-none active:text-primary">−</button>
                          <span className="text-[15px]">{qty}</span>
                          <button onClick={() => updateQuantity(product.id, qty + 1)} className="text-xl leading-none active:text-primary">+</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cart Bar */}
      {totalQuantity > 0 && (
        <motion.div
          initial={{ y: 100 }} animate={{ y: 0 }}
          className="absolute bottom-0 w-full px-5 pb-6 pt-4 bg-gradient-to-t from-bg-dark via-bg-dark to-transparent z-50 pointer-events-none"
        >
          <button
            onClick={onGoToCart}
            className="w-full bg-primary text-white rounded-[20px] p-4 flex items-center justify-between shadow-[0_10px_30px_rgba(255,107,0,0.3)] pointer-events-auto active:scale-[0.98] transition-transform"
          >
            <div className="flex flex-col items-start">
              <span className="text-[12px] font-bold tracking-wider uppercase text-white/80">{totalQuantity} ITEM{totalQuantity > 1 ? 'S' : ''}</span>
              <span className="font-extrabold text-lg">₹{itemTotal}</span>
            </div>
            <div className="font-bold tracking-wide flex items-center gap-2">
              Next <ChevronLeft className="w-5 h-5 rotate-180" />
            </div>
          </button>
        </motion.div>
      )}
    </div>
  );
}
