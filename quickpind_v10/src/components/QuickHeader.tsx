import { MapPin, ChevronDown, Search } from 'lucide-react';
import { motion } from 'motion/react';

export function QuickHeader({ name, address, onProfileClick, onSearchClick }: {
  name: string; address: string;
  onProfileClick: () => void;
  onSearchClick?: () => void;
}) {
  const street  = (address || '').split(',')[0]?.trim() || 'Set your location';
  const initial = (name || 'U')[0].toUpperCase();

  return (
    <header className="bg-white sticky top-0 z-50"
      style={{ boxShadow:'0 1px 0 #ebebeb' }}>

      <div className="px-5 pt-4 pb-2 flex items-center gap-3">
        {/* Location */}
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-semibold text-[#0c831f] uppercase tracking-[1.5px] leading-none mb-1.5">
            Delivery in 10 minutes
          </p>
          <button className="flex items-center gap-1.5 group -ml-0.5">
            <MapPin className="w-3.5 h-3.5 text-[#0c831f] shrink-0" />
            <span className="font-display font-semibold text-[14px] text-[#111] truncate max-w-[200px]">
              {street}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#888] shrink-0" />
          </button>
        </div>

        {/* Avatar */}
        <motion.button whileTap={{ scale:0.88 }} onClick={onProfileClick}
          className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center text-white text-[13px] font-display font-bold"
          style={{ background:'linear-gradient(135deg,#0c831f,#16a34a)' }}>
          {initial}
        </motion.button>
      </div>

      {/* Search */}
      <div className="px-5 pb-4">
        <motion.button whileTap={{ scale:0.99 }} onClick={onSearchClick}
          className="w-full flex items-center gap-3 bg-[#f7f7f7] rounded-[14px] px-4 py-3.5 border border-[#ebebeb]">
          <Search className="w-4 h-4 text-[#c4c4c4] shrink-0" />
          <span className="text-[14px] text-[#c4c4c4] font-body font-normal flex-1 text-left">
            Search for products…
          </span>
        </motion.button>
      </div>
    </header>
  );
}
