import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, limit, getDocs, orderBy } from 'firebase/firestore';
import { useCart } from '../context/CartContext';
import { Product } from '../types';
import { Plus, Minus } from 'lucide-react';
import { SmartImage } from './SmartImage';

// Curated static deals with real product names & working images
const STATIC: Product[] = [
  { id:'d1', name:"Amul Gold Full Cream Milk", price:31, marketPrice:33, discount:6, category:'Dairy & Eggs', description:'500 ml pouch', image:'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d2', name:"Lay's Classic Salted", price:20, marketPrice:22, discount:9, category:'Snacks', description:'48 g pack', image:'https://images.unsplash.com/photo-1621447504864-d8686e12698c?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d3', name:"Coca-Cola Can", price:45, marketPrice:50, discount:10, category:'Beverages', description:'300 ml can', image:'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d4', name:"Amul Butter", price:55, marketPrice:60, discount:8, category:'Dairy & Eggs', description:'100 g block', image:'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d5', name:"Maggi 2-Minute Noodles", price:14, marketPrice:18, discount:22, category:'Snacks', description:'70 g pack', image:'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d6', name:"Britannia Good Day Cashew", price:30, marketPrice:38, discount:21, category:'Snacks', description:'200 g pack', image:'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d7', name:"Basmati Rice Premium", price:199, marketPrice:249, discount:20, category:'Grocery', description:'1 kg bag', image:'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d8', name:"Farm Fresh Eggs", price:72, marketPrice:85, discount:15, category:'Dairy & Eggs', description:'Pack of 6', image:'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=300&q=80', isVeg:false, storeId:'store_quickpind_express', stock:true },
  { id:'d9', name:"Dove Body Soap", price:59, marketPrice:79, discount:25, category:'Personal Care', description:'100 g bar', image:'https://images.unsplash.com/photo-1600857544200-b2f468641c70?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d10', name:"Parle-G Biscuits", price:10, marketPrice:12, discount:17, category:'Snacks', description:'100 g', image:'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d11', name:"Red Bull Energy", price:115, marketPrice:125, discount:8, category:'Beverages', description:'250 ml can', image:'https://images.unsplash.com/photo-1546173159-315724a31696?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
  { id:'d12', name:"Amul Paneer", price:79, marketPrice:95, discount:17, category:'Dairy & Eggs', description:'200 g block', image:'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300&q=80', isVeg:true, storeId:'store_quickpind_express', stock:true },
];

export function BlinkitFlashDeals({ onCategorySelect }: { onCategorySelect?: (cat: string) => void }) {
  const [deals, setDeals] = useState<Product[]>(STATIC);
  const { items, addToCart, updateQuantity } = useCart();

  useEffect(() => {
    (async () => {
      try {
        const s = await getDocs(query(collection(db,'products'), where('stock','==',true), orderBy('discount','desc'), limit(24)));
        if (!s.empty) { setDeals(s.docs.map(d => ({ id:d.id, ...d.data() } as Product))); return; }
      } catch {}
      try {
        const s2 = await getDocs(query(collection(db,'products'), where('stock','==',true), limit(24)));
        if (!s2.empty) {
          const p = s2.docs.map(d => ({ id:d.id, ...d.data() } as Product));
          p.sort((a,b) => (b.discount||0) - (a.discount||0));
          setDeals(p);
        }
      } catch {}
    })();
  }, []);

  return (
    <div>
      {/* Section header */}
      <div className="px-5 mb-4 flex items-end justify-between">
        <div>
          <h2 className="font-display font-semibold text-[16px] text-[#111]">Best deals today</h2>
          <p className="font-body text-[12px] text-[#888] mt-0.5">Biggest discounts right now</p>
        </div>
        <button className="font-body text-[12px] font-semibold text-[#0c831f]">See all</button>
      </div>

      {/* Horizontal scroll */}
      <div className="pl-5 overflow-x-auto hide-scrollbar">
        <div className="flex gap-3 pr-5">
          {deals.slice(0,14).map((p, i) => {
            const qty = items.find(it => it.id === p.id)?.quantity || 0;
            return (
              <motion.div key={p.id}
                initial={{ opacity:0, x:20 }} animate={{ opacity:1, x:0 }}
                transition={{ delay: Math.min(i*0.045, 0.4) }}
                className="shrink-0 w-[152px] bg-white rounded-[16px] overflow-hidden flex flex-col"
                style={{ boxShadow:'0 1px 4px rgba(0,0,0,0.08),0 4px 16px rgba(0,0,0,0.04)', border:'1px solid #f0f0f0' }}>

                {/* Product image */}
                <div
                  className="relative cursor-pointer"
                  style={{ height: 120 }}
                  onClick={() => onCategorySelect && p.category && onCategorySelect(p.category)}
                >
                  <SmartImage
                    src={p.image} alt={p.name} category={p.category}
                    className="absolute inset-0 w-full h-full"
                    fit="contain"
                  />
                  {(p.discount||0) > 0 && (
                    <div className="absolute top-2 left-2 bg-[#0c831f] text-white text-[10px] font-black px-2 py-0.5 rounded-full">
                      {p.discount}% OFF
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="px-2.5 pt-2 pb-2.5 flex flex-col flex-1">
                  <p className="font-body text-[11px] text-[#888] font-normal truncate">{p.description}</p>
                  <p className="font-body text-[12.5px] font-semibold text-[#111] line-clamp-2 leading-snug mt-0.5 flex-1">{p.name}</p>
                  <div className="flex items-center justify-between mt-2">
                    <div>
                      <span className="font-display text-[14px] font-bold text-[#111]">₹{p.price}</span>
                      {p.marketPrice > p.price && (
                        <span className="text-[10px] text-[#afafaf] line-through ml-1">₹{p.marketPrice}</span>
                      )}
                    </div>

                    {/* ADD button — exact Blinkit style */}
                    {qty === 0 ? (
                      <motion.button whileTap={{ scale:0.82 }}
                        onClick={() => p.storeId && addToCart(p, p.storeId)}
                        className="w-8 h-8 rounded-[10px] border-2 border-[#0c831f] bg-white flex items-center justify-center"
                        style={{ boxShadow:'0 2px 6px rgba(12,131,31,0.18)' }}>
                        <Plus className="w-4 h-4 text-[#0c831f]" strokeWidth={2.8} />
                      </motion.button>
                    ) : (
                      <div className="flex items-center rounded-[10px] overflow-hidden"
                        style={{ background:'linear-gradient(135deg,#0c831f,#0ea829)', boxShadow:'0 2px 8px rgba(12,131,31,0.3)' }}>
                        <button onClick={() => updateQuantity(p.id, qty-1)}
                          className="w-7 h-7 flex items-center justify-center">
                          <Minus className="w-3.5 h-3.5 text-white" strokeWidth={2.8} />
                        </button>
                        <span className="text-[13px] font-black text-white w-5 text-center">{qty}</span>
                        <button onClick={() => updateQuantity(p.id, qty+1)}
                          className="w-7 h-7 flex items-center justify-center">
                          <Plus className="w-3.5 h-3.5 text-white" strokeWidth={2.8} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
