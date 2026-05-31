import { MapPin, Bell } from 'lucide-react';

export function TopBar() {
  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container/80 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-primary/5 flex justify-between items-center px-5 h-16">
      <div className="flex items-center gap-3">
        <button className="text-on-surface-variant hover:bg-white/10 transition-colors active:scale-95 duration-200 rounded-full p-2 flex items-center justify-center">
          <MapPin className="fill-current w-5 h-5" />
        </button>
        <h1 className="font-sans font-bold text-primary tracking-tight text-xl">Kotkapura Express</h1>
      </div>
      <button className="text-on-surface-variant hover:bg-white/10 transition-colors active:scale-95 duration-200 rounded-full p-2 flex items-center justify-center">
        <Bell className="w-5 h-5" />
      </button>
    </header>
  );
}
