import { Home, Search, ShoppingBag, User } from 'lucide-react';

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 w-full rounded-t-[32px] z-50 bg-surface-container-lowest/90 backdrop-blur-2xl border-t border-white/5 shadow-[0_-8px_30px_rgb(0,0,0,0.4)] flex justify-around items-center h-20 px-4 pb-2 md:hidden">
      <a href="#" className="flex flex-col items-center justify-center text-primary font-bold bg-primary/10 rounded-2xl px-5 py-2 hover:opacity-100 transition-all active:scale-95">
        <Home className="fill-current mb-1 w-5 h-5" />
        <span className="text-[11px] tracking-wide">Home</span>
      </a>
      <a href="#" className="flex flex-col items-center justify-center text-on-surface-variant opacity-70 hover:opacity-100 transition-all active:scale-95">
        <Search className="mb-1 w-5 h-5" />
        <span className="text-[11px] tracking-wide">Search</span>
      </a>
      <a href="#" className="flex flex-col items-center justify-center text-on-surface-variant opacity-70 hover:opacity-100 transition-all active:scale-95">
        <ShoppingBag className="mb-1 w-5 h-5" />
        <span className="text-[11px] tracking-wide">Orders</span>
      </a>
      <a href="#" className="flex flex-col items-center justify-center text-on-surface-variant opacity-70 hover:opacity-100 transition-all active:scale-95">
        <User className="mb-1 w-5 h-5" />
        <span className="text-[11px] tracking-wide">Profile</span>
      </a>
    </nav>
  );
}
