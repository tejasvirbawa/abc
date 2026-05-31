import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { getCategories } from '../lib/firestore-repo';
import { Category } from '../types';

// Exact Blinkit category colors + proper fallback images
// Images are from Unsplash with working IDs confirmed
const CAT_META: Record<string, { bg: string; gradient: string; emoji: string; img: string }> = {
  'Produce': {
    bg: '#E8F5E9', gradient: 'linear-gradient(145deg,#E8F5E9,#C8E6C9)',
    emoji: '🥦',
    img: 'https://images.unsplash.com/photo-1557844352-761f2565b576?w=160&q=80',
  },
  'Grocery': {
    bg: '#FFF8E1', gradient: 'linear-gradient(145deg,#FFF8E1,#FFE082)',
    emoji: '🌾',
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=160&q=80',
  },
  'Dairy & Eggs': {
    bg: '#E3F2FD', gradient: 'linear-gradient(145deg,#E3F2FD,#BBDEFB)',
    emoji: '🥛',
    img: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=160&q=80',
  },
  'Beverages': {
    bg: '#F3E5F5', gradient: 'linear-gradient(145deg,#F3E5F5,#CE93D8)',
    emoji: '🥤',
    img: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=160&q=80',
  },
  'Snacks': {
    bg: '#FFF3E0', gradient: 'linear-gradient(145deg,#FFF3E0,#FFCC80)',
    emoji: '🍿',
    img: 'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=160&q=80',
  },
  'Personal Care': {
    bg: '#FCE4EC', gradient: 'linear-gradient(145deg,#FCE4EC,#F48FB1)',
    emoji: '🧴',
    img: 'https://images.unsplash.com/photo-1556228578-567ba127e37f?w=160&q=80',
  },
  'Pharmacy': {
    bg: '#E8EAF6', gradient: 'linear-gradient(145deg,#E8EAF6,#C5CAE9)',
    emoji: '💊',
    img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=160&q=80',
  },
  'Food': {
    bg: '#FFF8E1', gradient: 'linear-gradient(145deg,#FFF8E1,#FFECB3)',
    emoji: '🍛',
    img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=160&q=80',
  },
  'Fast Food': {
    bg: '#FBE9E7', gradient: 'linear-gradient(145deg,#FBE9E7,#FFAB91)',
    emoji: '🍔',
    img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=160&q=80',
  },
  'Sports': {
    bg: '#E1F5FE', gradient: 'linear-gradient(145deg,#E1F5FE,#80DEEA)',
    emoji: '⚽',
    img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=160&q=80',
  },
  'Pet Care': {
    bg: '#E0F2F1', gradient: 'linear-gradient(145deg,#E0F2F1,#80CBC4)',
    emoji: '🐾',
    img: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=160&q=80',
  },
  'Cleaning': {
    bg: '#E1F5FE', gradient: 'linear-gradient(145deg,#E1F5FE,#B3E5FC)',
    emoji: '🧹',
    img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=160&q=80',
  },
  'Electronics': {
    bg: '#EDE7F6', gradient: 'linear-gradient(145deg,#EDE7F6,#CE93D8)',
    emoji: '📱',
    img: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=160&q=80',
  },
};

function CatTile({ cat, onSelect, index }: { cat: Category; onSelect: () => void; index: number }) {
  const meta = CAT_META[cat.name] || { bg: '#f5f5f5', gradient: 'linear-gradient(145deg,#f5f5f5,#e0e0e0)', emoji: '📦', img: '' };
  const [imgErr, setImgErr] = useState(false);
  // Use the known-good meta image if Firestore image fails
  const imgSrc = (!imgErr && cat.image && !cat.image.includes('firebasestorage')) ? cat.image : meta.img;
  const [tileErr, setTileErr] = useState(false);

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
      whileTap={{ scale: 0.88 }}
      onClick={onSelect}
      className="flex flex-col items-center gap-2"
    >
      {/* Square tile with gradient background */}
      <div className="w-full relative" style={{ paddingBottom: '100%' }}>
        <div className="absolute inset-0 rounded-[18px] overflow-hidden flex items-center justify-center"
          style={{ background: meta.gradient, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
          {!tileErr && imgSrc ? (
            <img
              src={`https://images.weserv.nl/?url=${encodeURIComponent(imgSrc)}&w=160&h=160&fit=cover&output=webp&q=80`}
              alt={cat.name}
              className="w-full h-full object-cover"
              onError={() => setTileErr(true)}
            />
          ) : (
            <span style={{ fontSize: '34px', lineHeight: 1 }}>{meta.emoji}</span>
          )}
        </div>
      </div>
      <span className="font-body text-[11px] font-semibold text-[#3d3d3d] text-center leading-tight w-full line-clamp-2">
        {cat.name}
      </span>
    </motion.button>
  );
}

export function CategoryGrid({ onCategorySelect }: { onCategorySelect: (cat: string) => void }) {
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories().then(setCats).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="px-4 pb-5 grid grid-cols-4 gap-3">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex flex-col items-center gap-2">
          <div className="w-full" style={{ paddingBottom: '100%', position: 'relative' }}>
            <div className="absolute inset-0 rounded-[18px] shimmer" />
          </div>
          <div className="h-3 w-14 rounded shimmer" />
        </div>
      ))}
    </div>
  );

  // Use static categories if Firestore is empty
  const displayCats = cats.length > 0 ? cats : Object.keys(CAT_META).map((name, i) => ({
    id: name, name, image: CAT_META[name].img, order: i,
  }));

  return (
    <div className="px-4 pb-5 grid grid-cols-4 gap-3">
      {displayCats.map((cat, i) => (
        <div key={cat.id}><CatTile
          cat={cat as Category}
          onSelect={() => onCategorySelect(cat.name)}
          index={i}
        /></div>
      ))}
    </div>
  );
}
