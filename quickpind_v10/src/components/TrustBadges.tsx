import { Truck, Tag, ShieldCheck, RotateCcw } from 'lucide-react';

const BADGES = [
  { icon: Truck, title: '10 min delivery', desc: 'From dark stores near you', color: 'text-[#1FAF5A]', bg: 'bg-[#1FAF5A]/15' },
  { icon: Tag, title: 'Best Prices', desc: 'Great cashback & offers', color: 'text-[#FF6B00]', bg: 'bg-[#FF6B00]/15' },
  { icon: ShieldCheck, title: '5000+ Products', desc: 'Groceries, care & more', color: 'text-[#3B82F6]', bg: 'bg-[#3B82F6]/15' },
  { icon: RotateCcw, title: 'Easy Returns', desc: 'Refund within hours', color: 'text-[#A855F7]', bg: 'bg-[#A855F7]/15' },
];

export function TrustBadges() {
  return (
    <div className="px-5 mb-8">
      <div className="grid grid-cols-2 gap-3">
        {BADGES.map((b, i) => (
          <div key={i} className="bg-surface border border-white/8 rounded-[18px] p-4 flex items-start gap-3">
            <div className={`w-9 h-9 rounded-[10px] ${b.bg} flex items-center justify-center shrink-0`}>
              <b.icon className={`w-5 h-5 ${b.color}`} />
            </div>
            <div>
              <p className="text-[13px] font-bold text-cream">{b.title}</p>
              <p className="text-[11px] text-text-muted mt-0.5 leading-tight">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
