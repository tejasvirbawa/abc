import { motion } from 'motion/react';
import { Utensils, ShoppingBasket, Pill, Package, Smartphone, PawPrint, PencilRuler, Wrench, Leaf, Shirt, Monitor } from 'lucide-react';

const CATEGORIES = [
  { id: 1, name: 'Food', icon: Utensils, color: 'bg-[#FF6B00]/15 text-[#FF6B00]', shadow: 'shadow-[#FF6B00]/10' },
  { id: 2, name: 'Grocery', icon: ShoppingBasket, color: 'bg-[#1FAF5A]/15 text-[#1FAF5A]', shadow: 'shadow-[#1FAF5A]/10' },
  { id: 3, name: 'Pharmacy', icon: Pill, color: 'bg-[#3B82F6]/15 text-[#3B82F6]', shadow: 'shadow-[#3B82F6]/10' },
  { id: 4, name: 'Produce', icon: Leaf, color: 'bg-[#84CC16]/15 text-[#84CC16]', shadow: 'shadow-[#84CC16]/10' },
  { id: 5, name: 'Fashion', icon: Shirt, color: 'bg-[#F43F5E]/15 text-[#F43F5E]', shadow: 'shadow-[#F43F5E]/10' },
  { id: 6, name: 'Gadgets', icon: Monitor, color: 'bg-[#06B6D4]/15 text-[#06B6D4]', shadow: 'shadow-[#06B6D4]/10' },
  { id: 7, name: 'Pet Care', icon: PawPrint, color: 'bg-[#A855F7]/15 text-[#A855F7]', shadow: 'shadow-[#A855F7]/10' },
  { id: 8, name: 'Courier', icon: Package, color: 'bg-[#737373]/15 text-[#737373]', shadow: 'shadow-[#737373]/10' },
];

export function QuickCategories({ onCategorySelect }: { onCategorySelect: (cat: string) => void }) {
  return (
    <div className="px-5 mb-8">
      <div className="grid grid-cols-4 sm:grid-cols-4 gap-y-6 gap-x-3">
        {CATEGORIES.map((cat, i) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => onCategorySelect(cat.name)}
            className="flex flex-col items-center gap-2 cursor-pointer group"
          >
            <div className={`w-[72px] h-[72px] rounded-[24px] flex items-center justify-center ${cat.color} ${cat.shadow} group-hover:scale-105 transition-transform shadow-xl`}>
              <cat.icon className="w-8 h-8 opacity-90" />
            </div>
            <span className="text-[12px] font-semibold tracking-wide text-text-muted">{cat.name}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
