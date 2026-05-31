import { Search, Mic } from 'lucide-react';
import { motion } from 'motion/react';

export function QuickSearch({ onOpenSearch }: { onOpenSearch: () => void }) {
  return (
    <div className="px-5 my-4">
      <motion.div
        whileTap={{ scale: 0.98 }}
        onClick={onOpenSearch}
        className="flex items-center gap-3 bg-surface border border-white/5 px-4 py-3.5 rounded-[20px] shadow-[0_8px_30px_rgba(0,0,0,0.4)] cursor-pointer"
      >
        <Search className="w-5 h-5 text-text-muted" />
        <div className="flex-1 text-[15px] font-medium text-text-muted/70">
          Search "iPhone", "H&M", "Pizza"...
        </div>
        <div className="w-[1px] h-6 bg-white/10 mx-1"></div>
        <button className="text-primary hover:text-primary-light hover:scale-110 active:scale-90 transition-all pointer-events-none">
          <Mic className="w-[22px] h-[22px]" />
        </button>
      </motion.div>
    </div>
  );
}
