import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Tag, Copy, Check, Clock, ChevronRight, Gift, Loader2 } from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Coupon } from '../types';

const STATIC_COUPONS: Coupon[] = [
  { id: 's1', code: 'WELCOME50', discount: 50, discountType: 'flat', minAmount: 199, maxUses: 1000, usedCount: 0, isActive: true, expiresAt: new Date(Date.now() + 90 * 86400000).toISOString(), createdAt: new Date().toISOString() },
  { id: 's2', code: 'QUICK20', discount: 20, discountType: 'percent', minAmount: 299, maxDiscount: 100, maxUses: 500, usedCount: 0, isActive: true, expiresAt: new Date(Date.now() + 60 * 86400000).toISOString(), createdAt: new Date().toISOString() },
  { id: 's3', code: 'BLINKIT10', discount: 10, discountType: 'percent', minAmount: 99, maxDiscount: 50, maxUses: 2000, usedCount: 0, isActive: true, expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(), createdAt: new Date().toISOString() },
  { id: 's4', code: 'FRESH15', discount: 15, discountType: 'percent', minAmount: 149, maxDiscount: 75, maxUses: 1000, usedCount: 0, isActive: true, expiresAt: new Date(Date.now() + 45 * 86400000).toISOString(), createdAt: new Date().toISOString() },
  { id: 's5', code: 'FIRSTORDER', discount: 100, discountType: 'flat', minAmount: 299, maxUses: 1, usedCount: 0, isActive: true, expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(), createdAt: new Date().toISOString() },
];

const BG_COLORS = [
  'from-[#FF6B00]/20 to-[#FF6B00]/5 border-[#FF6B00]/30',
  'from-[#1FAF5A]/20 to-[#1FAF5A]/5 border-[#1FAF5A]/30',
  'from-[#3B82F6]/20 to-[#3B82F6]/5 border-[#3B82F6]/30',
  'from-[#A855F7]/20 to-[#A855F7]/5 border-[#A855F7]/30',
  'from-[#F43F5E]/20 to-[#F43F5E]/5 border-[#F43F5E]/30',
];
const TEXT_COLORS = ['text-[#FF6B00]', 'text-[#1FAF5A]', 'text-[#3B82F6]', 'text-[#A855F7]', 'text-[#F43F5E]'];

function daysLeft(iso: string) {
  const diff = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(diff / 86400000));
}

export function CouponsModal({ onClose }: { onClose: () => void }) {
  const [coupons, setCoupons] = useState<Coupon[]>(STATIC_COUPONS);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(query(collection(db, 'coupons'), where('isActive', '==', true)));
        if (!snap.empty) {
          const db_coupons = snap.docs.map(d => ({ id: d.id, ...d.data() } as Coupon));
          // Merge: db first, then static ones not in db
          const dbCodes = new Set(db_coupons.map(c => c.code));
          const merged = [...db_coupons, ...STATIC_COUPONS.filter(c => !dbCodes.has(c.code))];
          setCoupons(merged);
        }
      } catch { /* use static */ }
      setLoading(false);
    };
    load();
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopied(code);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-end"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="w-full bg-bg-dark rounded-t-[32px] border-t border-white/10 max-h-[85vh] flex flex-col"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-white/20 rounded-full" />
        </div>

        {/* Header */}
        <div className="px-5 py-4 flex items-center justify-between border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[12px] bg-primary/15 flex items-center justify-center">
              <Gift className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h2 className="text-[18px] font-extrabold text-cream">Coupons & Offers</h2>
              <p className="text-[11px] text-text-muted">Tap to copy any code</p>
            </div>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center active:scale-90 transition-transform">
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 hide-scrollbar">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-7 h-7 animate-spin text-primary" />
            </div>
          ) : (
            coupons.map((c, i) => (
              <motion.div
                key={c.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className={`bg-gradient-to-br ${BG_COLORS[i % BG_COLORS.length]} border rounded-[20px] p-4`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Tag className={`w-4 h-4 ${TEXT_COLORS[i % TEXT_COLORS.length]}`} />
                      <span className={`text-[11px] font-bold uppercase tracking-wider ${TEXT_COLORS[i % TEXT_COLORS.length]}`}>
                        {c.discountType === 'flat' ? `₹${c.discount} OFF` : `${c.discount}% OFF`}
                      </span>
                    </div>
                    <p className="text-[22px] font-extrabold text-cream tracking-wider mb-1">{c.code}</p>
                    <p className="text-[12px] text-text-muted">
                      Min. order ₹{c.minAmount}
                      {c.maxDiscount ? ` • Max ₹${c.maxDiscount} off` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() => handleCopy(c.code)}
                    className="flex items-center gap-1.5 bg-white/10 border border-white/15 px-3 py-2 rounded-[12px] active:scale-90 transition-all shrink-0"
                  >
                    {copied === c.code ? (
                      <><Check className="w-4 h-4 text-green-400" /><span className="text-[12px] font-bold text-green-400">Copied!</span></>
                    ) : (
                      <><Copy className="w-4 h-4 text-cream" /><span className="text-[12px] font-bold text-cream">Copy</span></>
                    )}
                  </button>
                </div>
                <div className="mt-3 pt-3 border-t border-white/10 flex items-center gap-1.5">
                  <Clock className="w-3 h-3 text-text-muted" />
                  <span className="text-[11px] text-text-muted">
                    {daysLeft(c.expiresAt) === 0 ? 'Expires today!' : `Expires in ${daysLeft(c.expiresAt)} days`}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
