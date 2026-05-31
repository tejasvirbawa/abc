import { motion } from 'motion/react';
import { Star, Clock, Bike, MapPin } from 'lucide-react';
import { Store } from '../types';
import { useEffect, useState } from 'react';
import { getNearbyStores, getAllStores } from '../lib/firestore-repo';

function SImg({ src, alt }: { src: string; alt: string }) {
  const [err, setErr] = useState(false);
  if (err || !src) return <div className="w-full h-full bg-[#f2f2f7] flex items-center justify-center text-4xl">🏪</div>;
  return <img src={src} alt={alt} className="w-full h-full object-cover" onError={() => setErr(true)} />;
}

export function QuickStoreFeed({
  onStoreSelect,
  address = '',
  userLocation,
}: {
  onStoreSelect: (id: string) => void;
  userCity?: string;
  address?: string;
  userLocation?: { lat: number; lng: number };
}) {
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        let data: any[] = [];
        if (userLocation) data = await getNearbyStores(userLocation.lat, userLocation.lng, 15);
        if (!data.length) data = await getAllStores() as any[];
        setStores(data);
      } catch { setStores([]); }
      finally { setLoading(false); }
    })();
  }, [userLocation]);

  if (loading) return (
    <div className="px-4 mb-28 space-y-4">
      {[1,2].map(i => (
        <div key={i} className="border border-[#e8e8e8] rounded-[18px] overflow-hidden animate-pulse">
          <div className="h-[140px] bg-[#f2f2f7]" />
          <div className="p-3 space-y-2">
            <div className="h-4 bg-[#f2f2f7] rounded w-2/3" />
            <div className="h-3 bg-[#f2f2f7] rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );

  if (!stores.length) return (
    <div className="px-4 mb-28 py-12 text-center text-[#999]">
      <MapPin className="w-12 h-12 mx-auto mb-3 opacity-30" />
      <p className="font-semibold">No stores yet</p>
      <p className="text-sm mt-1">Run the seed tool to add stores.</p>
    </div>
  );

  return (
    <div className="px-4 mb-28 space-y-4">
      {stores.map((store, i) => (
        <motion.div
          key={store.id}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onStoreSelect(store.id)}
          className="bg-white border border-[#e8e8e8] rounded-[18px] overflow-hidden cursor-pointer"
          style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
        >
          <div className="relative h-[140px] bg-[#f2f2f7]">
            <SImg src={store.image} alt={store.name} />
            {/* Closed overlay */}
            {store.isOpen === false && (
              <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                <span className="text-[#999] font-bold text-[14px]">Closed</span>
              </div>
            )}
          </div>
          <div className="px-4 py-3">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className="text-[15px] font-bold text-[#1a1a1a] truncate">{store.name}</h3>
                <p className="text-[12px] text-[#0c831f] font-semibold mt-0.5">{store.offers || 'Free delivery on orders above ₹199'}</p>
              </div>
              <div className="flex items-center gap-1 bg-[#0c831f] text-white text-[12px] font-bold px-2.5 py-1 rounded-[8px] shrink-0 ml-3">
                <Star className="w-3 h-3 fill-white" />
                {store.rating || '4.5'}
              </div>
            </div>
            <div className="flex items-center gap-4 mt-2.5 text-[12px] text-[#666]">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#999]" />
                {store.time || '20–30 min'}
              </span>
              {store.distance != null && (
                <span className="flex items-center gap-1.5">
                  <Bike className="w-3.5 h-3.5 text-[#999]" />
                  {typeof store.distance === 'number' ? store.distance.toFixed(1) : store.distance} km
                </span>
              )}
              <span className="text-[#0c831f] font-semibold">Free delivery</span>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
