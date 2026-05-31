import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronRight } from 'lucide-react';

// All section data with inline Unsplash images (no Firestore needed)
const SECTIONS = [
  {
    name: 'Fruits & Vegetables',
    emoji: '🥬',
    bg: '#e8f5e9',
    category: 'Produce',
    items: [
      { label:'Tomato',    img:'https://images.unsplash.com/photo-1546548973-e418f1af81bc?w=120&q=75',   off:'28% off' },
      { label:'Potato',   img:'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=120&q=75', off:'28% off' },
      { label:'Onion',    img:'https://images.unsplash.com/photo-1618512498248-a756a5a61f29?w=120&q=75', off:'29% off' },
      { label:'Carrot',   img:'https://images.unsplash.com/photo-1598170845498-6e8befe7c9dd?w=120&q=75', off:'32% off' },
      { label:'Capsicum', img:'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=120&q=75',   off:'37% off' },
      { label:'Spinach',  img:'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=120&q=75', off:'29% off' },
      { label:'Apple',    img:'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=120&q=75', off:'20% off' },
      { label:'Banana',   img:'https://images.unsplash.com/photo-1528825871115-3581a5387919?w=120&q=75', off:'30% off' },
    ],
  },
  {
    name: 'Dairy & Breakfast',
    emoji: '🥛',
    bg: '#e3f2fd',
    category: 'Dairy & Eggs',
    items: [
      { label:'Milk',     img:'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=120&q=75',  off:'6% off' },
      { label:'Eggs',     img:'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=120&q=75',off:'15% off' },
      { label:'Paneer',   img:'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=120&q=75',off:'17% off' },
      { label:'Curd',     img:'https://images.unsplash.com/photo-1631898039728-a2b86a8da6c2?w=120&q=75',off:'13% off' },
      { label:'Butter',   img:'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=120&q=75',off:'8% off' },
      { label:'Cheese',   img:'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=120&q=75',off:'14% off' },
    ],
  },
  {
    name: 'Cold Drinks & Juices',
    emoji: '🥤',
    bg: '#f3e5f5',
    category: 'Beverages',
    items: [
      { label:'Coca-Cola', img:'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=120&q=75', off:'10% off' },
      { label:'Pepsi',     img:'https://images.unsplash.com/photo-1553456558-aff63285bdd1?w=120&q=75', off:'10% off' },
      { label:'Red Bull',  img:'https://images.unsplash.com/photo-1546173159-315724a31696?w=120&q=75', off:'8% off' },
      { label:'Water',     img:'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=120&q=75', off:'9% off' },
      { label:'OJ',        img:'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=120&q=75',off:'14% off' },
      { label:'Lassi',     img:'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=120&q=75',off:'21% off' },
    ],
  },
  {
    name: 'Snacks & Munchies',
    emoji: '🍿',
    bg: '#fff3e0',
    category: 'Snacks',
    items: [
      { label:"Lay's",    img:'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=120&q=75',off:'9% off' },
      { label:'Oreo',     img:'https://images.unsplash.com/photo-1590080875851-4b2b28f39bba?w=120&q=75',off:'21% off' },
      { label:'Maggi',    img:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=120&q=75',off:'22% off' },
      { label:'Dairy Milk',img:'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=120&q=75',off:'14% off' },
      { label:'KitKat',   img:'https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=120&q=75',off:'18% off' },
      { label:'Parle-G',  img:'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=120&q=75',off:'17% off' },
    ],
  },
  {
    name: 'Grocery & Staples',
    emoji: '🌾',
    bg: '#fff8e1',
    category: 'Grocery',
    items: [
      { label:'Atta',     img:'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=120&q=75',off:'15% off' },
      { label:'Rice',     img:'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=120&q=75',off:'20% off' },
      { label:'Dal',      img:'https://images.unsplash.com/photo-1612257417822-bda05a08a2c3?w=120&q=75',off:'19% off' },
      { label:'Oil',      img:'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=120&q=75',off:'17% off' },
      { label:'Honey',    img:'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=120&q=75',off:'17% off' },
      { label:'Masala',   img:'https://images.unsplash.com/photo-1532336414038-cf19250c5757?w=120&q=75',off:'22% off' },
    ],
  },
  {
    name: 'Beauty & Personal Care',
    emoji: '🧴',
    bg: '#fce4ec',
    category: 'Personal Care',
    items: [
      { label:'Shampoo',  img:'https://images.unsplash.com/photo-1631729371254-42c2892f0e6e?w=120&q=75',off:'17% off' },
      { label:'Soap',     img:'https://images.unsplash.com/photo-1600857544200-b2f468641c70?w=120&q=75',off:'25% off' },
      { label:'Deo',      img:'https://images.unsplash.com/photo-1592751069072-0e8f90e15a80?w=120&q=75',off:'18% off' },
      { label:'Lotion',   img:'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=120&q=75',off:'16% off' },
      { label:'Sunscreen',img:'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=120&q=75',off:'13% off' },
      { label:'Facewash', img:'https://images.unsplash.com/photo-1556228578-567ba127e37f?w=120&q=75',off:'15% off' },
    ],
  },
  {
    name: 'Pharmacy & Wellness',
    emoji: '💊',
    bg: '#e8eaf6',
    category: 'Pharmacy',
    items: [
      { label:'Vitamins',   img:'https://images.unsplash.com/photo-1550572017-edd951b55104?w=120&q=75',off:'14% off' },
      { label:'Sanitizer',  img:'https://images.unsplash.com/photo-1584744982491-665216d95f8b?w=120&q=75',off:'17% off' },
      { label:'Masks',      img:'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=120&q=75',off:'18% off' },
      { label:'Pain Relief',img:'https://images.unsplash.com/photo-1583947215257-9df08e53379b?w=120&q=75',off:'17% off' },
    ],
  },
  {
    name: 'Sports & Fitness',
    emoji: '⚽',
    bg: '#e1f5fe',
    category: 'Sports',
    items: [
      { label:'Yoga Mat',  img:'https://images.unsplash.com/photo-1544367654-00d02525ea97?w=120&q=75',off:'29% off' },
      { label:'Cricket',   img:'https://images.unsplash.com/photo-1531415074968-036ad1a5a4de?w=120&q=75',off:'25% off' },
      { label:'Football',  img:'https://images.unsplash.com/photo-1575361204480-aadea25e6e68?w=120&q=75',off:'23% off' },
      { label:'Dumbbells', img:'https://images.unsplash.com/photo-1517963628622-8c43ec0a7c01?w=120&q=75',off:'22% off' },
      { label:'Protein',   img:'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?w=120&q=75',off:'23% off' },
    ],
  },
  {
    name: 'Pet Care',
    emoji: '🐾',
    bg: '#e0f2f1',
    category: 'Pet Care',
    items: [
      { label:'Dog Food', img:'https://images.unsplash.com/photo-1601758228041-f3b2795255f1?w=120&q=75',off:'14% off' },
      { label:'Cat Food', img:'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=120&q=75',off:'17% off' },
    ],
  },
  {
    name: 'Cleaning Essentials',
    emoji: '🧹',
    bg: '#e1f5fe',
    category: 'Cleaning',
    items: [
      { label:'Dishwash', img:'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=120&q=75',off:'24% off' },
      { label:'Detergent',img:'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=120&q=75',off:'16% off' },
      { label:'Floor',    img:'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=120&q=75',off:'18% off' },
    ],
  },
];

function SubItem({ label, img, off, onClick }: { label:string; img:string; off:string; onClick:()=>void }) {
  const [err, setErr] = useState(false);
  return (
    <motion.button whileTap={{ scale:0.88 }} onClick={onClick}
      className="shrink-0 flex flex-col items-center gap-1.5 w-[80px]">
      <div className="w-[72px] h-[72px] rounded-[14px] overflow-hidden bg-[#f5f5f5] border border-[#eee]">
        {!err ? (
          <img
            src={`https://images.weserv.nl/?url=${encodeURIComponent(img)}&w=120&h=120&fit=cover&output=webp&q=75`}
            alt={label}
            className="w-full h-full object-cover"
            onError={() => setErr(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-[#f5f5f5]">
            <span className="text-[28px]">📦</span>
          </div>
        )}
      </div>
      <p className="font-body text-[11px] font-medium text-[#3d3d3d] text-center leading-tight line-clamp-1 w-full">{label}</p>
      <p className="font-body text-[10px] font-semibold text-[#0c831f]">{off}</p>
    </motion.button>
  );
}

export function BlinkitCategories({ onCategorySelect }: { onCategorySelect:(cat:string)=>void }) {
  return (
    <div className="space-y-1">
      {SECTIONS.map((sec, si) => (
        <div key={si} className="bg-white">
          {/* Section header */}
          <button
            onClick={() => onCategorySelect(sec.category)}
            className="w-full flex items-center justify-between px-4 py-3.5 border-b border-[#f5f5f5]"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[20px]"
                style={{ background: sec.bg }}>
                {sec.emoji}
              </div>
              <span className="font-display font-semibold text-[14px] text-[#111]">{sec.name}</span>
            </div>
            <div className="flex items-center gap-1 font-body text-[12px] font-semibold text-[#0c831f]">
              See all
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>

          {/* Sub-items horizontal scroll */}
          <div className="px-4 py-3.5 overflow-x-auto hide-scrollbar">
            <div className="flex gap-3">
              {sec.items.map((item, ii) => (
                <div key={ii}><SubItem
                  label={item.label}
                  img={item.img}
                  off={item.off}
                  onClick={() => onCategorySelect(sec.category)}
                /></div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
