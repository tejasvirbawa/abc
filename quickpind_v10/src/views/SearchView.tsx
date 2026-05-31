import { useState, useEffect, useCallback, useRef } from 'react';
import { Search, ChevronLeft, Clock, Loader2, X, TrendingUp, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { searchProducts, searchStores, getStores } from '../lib/firestore-repo';
import { saveRecentSearch, getRecentSearches, clearRecentSearches } from '../lib/firestore-repo-extended';
import { auth } from '../lib/firebase';
import { safeImageSrc } from '../lib/storage';
import { Store, Product } from '../types';

const TRENDING = ['Butter Chicken', 'Pizza', 'Biryani', 'Cold Coffee', 'Paneer', 'Burger'];

export function CategoryView({ onBack, onStoreSelect, category, userProfile }: {
  onBack: () => void;
  onStoreSelect: (id: string) => void;
  category: string;
  userProfile?: { name: string; address: string };
}) {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    import('../lib/firestore-repo').then(({ getStoresByCategory, getStores }) => {
      getStoresByCategory(category)
        .then(s => { setStores(s); setLoading(false); })
        .catch(() => { getStores().then(all => { setStores(all); setLoading(false); }); });
    });
  }, [category]);

  return (
    <div className="h-full bg-bg-dark text-cream flex flex-col relative">
      <header className="px-5 pt-6 pb-4 relative z-10 flex gap-3 items-center border-b border-white/5">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full active:scale-95 transition-transform shrink-0"><ChevronLeft className="w-6 h-6" /></button>
        <h2 className="text-xl font-bold">{category}</h2>
      </header>
      <div className="flex-1 overflow-y-auto px-5 pt-6 pb-32 hide-scrollbar">
        {loading ? (
          <div className="flex justify-center pt-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : stores.length === 0 ? (
          <div className="text-center pt-20 text-text-muted">
            <p className="text-lg font-semibold">No stores found</p>
            <p className="text-sm mt-1">Check back soon for {category} stores</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {stores.map((store, i) => (
              <motion.div
                key={store.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => onStoreSelect(store.id)}
                className="bg-surface rounded-[24px] overflow-hidden border border-white/5 shadow-xl cursor-pointer"
              >
                <div className="relative h-40 w-full">
                  <img
                    src={safeImageSrc(store.image)}
                    alt={store.name}
                    className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).src = '/images/default-product.png'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bg-dark/90 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <h3 className="text-lg font-bold text-cream">{store.name}</h3>
                    <div className="flex items-center gap-2 text-xs text-text-muted font-medium">
                      <span>{store.time || '20-30 min'}</span>
                      <span>•</span>
                      <span>{store.distance ? `${store.distance} km` : 'Nearby'}</span>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4 bg-green-500/20 backdrop-blur-md border border-green-500/30 text-green-400 px-2 py-1 rounded-lg text-xs font-bold">
                    {store.rating} ★
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function SearchView({ onBack, onStoreSelect, initialQuery = '', userProfile }: {
  onBack: () => void;
  onStoreSelect: (id: string) => void;
  initialQuery?: string;
  userProfile?: { name: string; address: string };
}) {
  const [query, setQuery] = useState(initialQuery);
  const [stores, setStores] = useState<Store[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const [isListening, setIsListening] = useState(false);
  const debounce = useRef<NodeJS.Timeout | null>(null);
  const uid = auth.currentUser?.uid;

  useEffect(() => {
    if (uid) {
      getRecentSearches(uid).then(setRecentSearches);
    }
  }, [uid]);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setStores([]);
      setProducts([]);
      return;
    }
    setIsSearching(true);
    try {
      const [s, p] = await Promise.all([searchStores(q), searchProducts(q)]);
      setStores(s);
      setProducts(p);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => doSearch(query), 400);
    return () => { if (debounce.current) clearTimeout(debounce.current); };
  }, [query, doSearch]);

  const handleSearch = (q: string) => {
    setQuery(q);
    if (q.trim() && uid) {
      saveRecentSearch(uid, q.trim());
      setRecentSearches(prev => [q.trim(), ...prev.filter(r => r !== q.trim())].slice(0, 8));
    }
  };

  const handleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) return alert('Voice search not supported in this browser');
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e: any) => {
      const transcript = e.results[0][0].transcript;
      setQuery(transcript);
      doSearch(transcript);
    };
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const hasResults = stores.length > 0 || products.length > 0;

  return (
    <div className="h-full bg-bg-dark text-cream flex flex-col">
      {/* Search Header */}
      <header className="px-5 pt-6 pb-4 relative z-10 flex gap-3 items-center border-b border-white/5 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full active:scale-95 transition-transform shrink-0">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && query.trim() && handleSearch(query)}
            placeholder="Search stores, dishes..."
            className="w-full bg-surface-light border border-white/10 rounded-[16px] pl-10 pr-10 py-3 text-[14px] text-cream placeholder-text-muted focus:border-primary/50 outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-text-muted" />
            </button>
          )}
        </div>
        <button onClick={handleVoiceSearch} className={`w-10 h-10 rounded-full flex items-center justify-center border ${isListening ? 'bg-primary border-primary' : 'bg-surface-light border-white/10'} active:scale-95 transition-all`}>
          <Mic className={`w-4 h-4 ${isListening ? 'text-white animate-pulse' : 'text-text-muted'}`} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-32 hide-scrollbar">
        {isSearching && (
          <div className="flex justify-center pt-10">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </div>
        )}

        {/* No query: recent + trending */}
        {!query.trim() && !isSearching && (
          <div className="space-y-6">
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-[15px] flex items-center gap-2"><Clock className="w-4 h-4 text-text-muted" /> Recent</h3>
                  <button
                    onClick={() => { if (uid) clearRecentSearches(uid); setRecentSearches([]); }}
                    className="text-xs text-primary font-bold"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map(r => (
                    <button
                      key={r}
                      onClick={() => setQuery(r)}
                      className="px-3 py-1.5 bg-surface rounded-full border border-white/10 text-[13px] text-text-muted active:scale-95 transition-transform"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <h3 className="font-bold text-[15px] mb-3 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Trending</h3>
              <div className="flex flex-wrap gap-2">
                {TRENDING.map(t => (
                  <button
                    key={t}
                    onClick={() => setQuery(t)}
                    className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-full text-[13px] text-primary font-medium active:scale-95 transition-transform"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        {!isSearching && query.trim() && (
          <>
            {!hasResults ? (
              <div className="text-center pt-20 text-text-muted">
                <p className="text-lg font-semibold">No results for "{query}"</p>
                <p className="text-sm mt-1">Try a different search term</p>
              </div>
            ) : (
              <div className="space-y-6">
                {stores.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[15px] mb-3 text-text-muted uppercase tracking-wider text-[12px]">Stores</h3>
                    <div className="space-y-3">
                      {stores.map(store => (
                        <motion.div
                          key={store.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => onStoreSelect(store.id)}
                          className="flex items-center gap-3 p-3 bg-surface rounded-[20px] border border-white/5 cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          <img
                            src={imgErrors[store.id] ? '/images/default-product.png' : safeImageSrc(store.image)}
                            alt={store.name}
                            className="w-14 h-14 rounded-[14px] object-cover shrink-0"
                            onError={() => setImgErrors(p => ({ ...p, [store.id]: true }))}
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-[15px] truncate">{store.name}</h4>
                            <p className="text-text-muted text-[13px]">{store.tags?.slice(0, 2).join(' • ')}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-green-400 text-[12px] font-bold">{store.rating} ★</span>
                              <span className="text-text-muted text-[12px]">{store.time || '20 min'}</span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {products.length > 0 && (
                  <div>
                    <h3 className="font-bold text-[12px] mb-3 text-text-muted uppercase tracking-wider">Products</h3>
                    <div className="space-y-3">
                      {products.slice(0, 10).map(product => (
                        <motion.div
                          key={product.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => product.storeId && onStoreSelect(product.storeId)}
                          className="flex items-center gap-3 p-3 bg-surface rounded-[20px] border border-white/5 cursor-pointer active:scale-[0.98] transition-transform"
                        >
                          <img
                            src={imgErrors[product.id] ? '/images/default-product.png' : safeImageSrc(product.image)}
                            alt={product.name}
                            className="w-14 h-14 rounded-[14px] object-cover shrink-0"
                            onError={() => setImgErrors(p => ({ ...p, [product.id]: true }))}
                          />
                          <div className="flex-1">
                            <h4 className="font-bold text-[15px]">{product.name}</h4>
                            <p className="text-text-muted text-[12px] line-clamp-1">{product.description}</p>
                            <p className="text-primary font-bold text-[14px] mt-0.5">₹{product.price}</p>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
