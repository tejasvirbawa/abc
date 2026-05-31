import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const FALLBACK = [
  { id:'1', bg:'#0c831f', label:'DELIVERY IN', title:'10 minutes', sub:'Fresh groceries at your door', img:'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80' },
  { id:'2', bg:'#e65100', label:'TODAY ONLY', title:'66% OFF', sub:'Grocery & Staples sale', img:'https://images.unsplash.com/photo-1506617564039-2f3b650b7010?w=500&q=80' },
  { id:'3', bg:'#1565c0', label:'NEW ARRIVAL', title:'Sports & Fitness', sub:'Cricket, Yoga, Gym & more', img:'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&q=80' },
  { id:'4', bg:'#6a1b9a', label:'FIRST ORDER', title:'₹50 OFF', sub:'Use code WELCOME50', img:'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=500&q=80' },
];

export function PromoCarousel() {
  const [slides, setSlides] = useState(FALLBACK);
  const [cur, setCur] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    getDocs(query(collection(db,'banners'), where('isActive','==',true)))
      .then(s => {
        if (!s.empty) {
          const d = s.docs
            .map(doc => ({ id:doc.id, ...doc.data() } as any))
            .sort((a:any,b:any) => (a.order||0)-(b.order||0));
          setSlides(d.map((b:any) => ({
            id: b.id,
            bg: b.bg || '#0c831f',
            label: b.label || 'QUICKPIND',
            title: b.title,
            sub: b.subtitle || b.sub || '',
            img: b.image || '',
          })));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    timer.current = setInterval(() => setCur(c => (c+1) % slides.length), 4200);
    return () => clearInterval(timer.current);
  }, [slides.length]);

  return (
    <div className="px-4 mb-4">
      {/* Main banner */}
      <div className="relative overflow-hidden rounded-[20px]" style={{ height: 164 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={slides[cur].id}
            initial={{ opacity:0, x:40 }}
            animate={{ opacity:1, x:0 }}
            exit={{ opacity:0, x:-40 }}
            transition={{ duration:0.28, ease:'easeOut' }}
            className="absolute inset-0 flex items-center overflow-hidden"
            style={{ background: slides[cur].bg }}
          >
            {/* Text content */}
            <div className="flex-1 px-5 z-10 relative min-w-0">
              <p className="font-body text-[10px] font-semibold text-white/60 uppercase tracking-[2px] mb-1.5">
                {slides[cur].label}
              </p>
              <p className="font-display font-bold text-[25px] text-white leading-[1.15] tracking-[-0.5px]">
                {slides[cur].title}
              </p>
              <p className="font-body text-[13px] text-white/70 font-normal mt-1.5">
                {slides[cur].sub}
              </p>
              <div className="mt-3.5 inline-flex bg-white/15 rounded-full px-4 py-1.5 border border-white/20">
                <span className="font-body text-[12px] font-semibold text-white">Order now →</span>
              </div>
            </div>

            {/* Background image (decorative) */}
            {slides[cur].img && (
              <div className="absolute right-0 top-0 h-full w-[160px] shrink-0">
                <img src={`https://images.weserv.nl/?url=${encodeURIComponent(slides[cur].img)}&w=240&h=200&fit=cover&output=webp&q=70`}
                  alt="" className="w-full h-full object-cover opacity-30"
                  onError={e => { (e.target as HTMLElement).style.display='none'; }} />
                <div className="absolute inset-0" style={{ background:'linear-gradient(to right, '+slides[cur].bg+' 0%, transparent 100%)' }} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-1.5 mt-2.5">
        {slides.map((_, i) => (
          <motion.button
            key={i} onClick={() => setCur(i)}
            animate={{ width: i===cur ? 20 : 6, background: i===cur ? '#0c831f' : '#d0d0d0' }}
            transition={{ duration:0.22 }}
            className="h-1.5 rounded-full"
          />
        ))}
      </div>
    </div>
  );
}
