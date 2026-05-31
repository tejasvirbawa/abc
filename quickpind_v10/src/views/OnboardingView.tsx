import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Navigation, ArrowRight, Loader2, Search } from 'lucide-react';

export function OnboardingView({ onComplete, initialData }: { onComplete: (profile: { name: string, address: string, isAutoDetected: boolean, location?: { lat: number; lng: number } }) => void, initialData?: {name: string, address: string, isAutoDetected: boolean, location?: { lat: number; lng: number }} | null }) {
  const [name, setName] = useState(initialData?.name || '');
  const [address, setAddress] = useState(initialData?.address || '');
  const [location, setLocation] = useState<{ lat: number; lng: number } | undefined>(initialData?.location);
  const [isLocating, setIsLocating] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const debounceTimeout = useRef<NodeJS.Timeout | null>(null);

  const handleAutoDetect = () => {
    setIsLocating(true);
    
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          setLocation({ lat, lng });
          
          try {
            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
            const data = await response.json();
            if (data && data.display_name) {
              setAddress(data.display_name);
              setSuggestions([]);
            } else {
              alert("No results found");
            }
          } catch (e) {
            console.error("Geocoder failed due to: ", e);
            // Fallback
            setAddress("Sector 40, Chandigarh");
          } finally {
            setIsLocating(false);
          }
        },
        (error) => {
          setIsLocating(false);
          alert("Couldn't detect location. Please enter manually.");
        }
      );
    } else {
      setIsLocating(false);
      alert("Geolocation is not supported by your browser");
    }
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setAddress(val);

    if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

    if (val.length < 3) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    debounceTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}&limit=5&countrycodes=in`);
        const data = await res.json();
        setSuggestions(data);
      } catch (e) {
        console.error("Search failed:", e);
      } finally {
        setIsSearching(false);
      }
    }, 800); // 800ms debounce to respect Nominatim limits
  };

  const selectSuggestion = (sugg: any) => {
    setAddress(sugg.display_name);
    setLocation({ lat: parseFloat(sugg.lat), lng: parseFloat(sugg.lon) });
    setSuggestions([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.length < 2 || address.length < 3) return;
    onComplete({ name, address, isAutoDetected: true, location });
  };

  return (
    <div className="h-full bg-bg-dark text-cream flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 blur-[100px] rounded-full pointer-events-none"></div>
      <div className="absolute top-1/2 left-[-50px] w-64 h-64 bg-secondary/10 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="flex-1 flex flex-col justify-center px-6 relative z-10 w-full overflow-y-auto pb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center pt-8">
          <div className="w-16 h-16 bg-surface rounded-[24px] mx-auto mb-6 flex items-center justify-center border border-white/10 shadow-lg">
            <MapPin className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2">Set Up Profile</h1>
          <p className="text-text-muted">Tell us who you are & where you live.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-surface glass-surface p-6 rounded-[32px] border border-white/10 shadow-2xl">
          <form onSubmit={handleSubmit} className="flex flex-col gap-5 relative">
            <div>
              <label className="text-[13px] font-bold tracking-widest text-text-muted uppercase mb-2 block">Your Full Name</label>
              <div className="bg-surface-light border border-white/10 rounded-[20px] focus-within:border-primary/50 transition-all p-1">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Tejasvir Singh"
                  className="w-full bg-transparent border-none outline-none text-[15px] font-bold text-cream px-4 py-3 placeholder:text-text-muted/50"
                  autoFocus
                />
              </div>
            </div>

            <div className="relative">
              <label className="text-[13px] font-bold tracking-widest text-text-muted uppercase mb-2 block">Home Address</label>
              <div className="flex gap-2">
                <div className="flex-1 bg-surface-light border border-white/10 rounded-[20px] focus-within:border-primary/50 transition-all p-1 relative">
                  <input
                    type="text"
                    value={address}
                    onChange={handleAddressChange}
                    placeholder="Search your location..."
                    className="w-full bg-transparent border-none outline-none text-[15px] font-bold text-cream px-4 py-3 placeholder:text-text-muted/50"
                  />
                  {isSearching && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                       <Loader2 className="w-5 h-5 animate-spin text-text-muted" />
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleAutoDetect}
                  disabled={isLocating}
                  className="w-12 h-12 bg-secondary/20 border border-secondary/30 text-secondary rounded-[16px] flex items-center justify-center shrink-0 hover:bg-secondary/30 active:scale-95 transition-all"
                >
                  {isLocating ? <div className="w-5 h-5 border-2 border-secondary/30 border-t-secondary rounded-full animate-spin"></div> : <Navigation className="w-5 h-5" />}
                </button>
              </div>

              {/* Suggestions Dropdown */}
              <AnimatePresence>
                {suggestions.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 right-0 mt-2 bg-surface-light border border-white/10 rounded-[16px] overflow-hidden shadow-2xl z-50 max-h-[200px] overflow-y-auto"
                  >
                     {suggestions.map((sugg, i) => (
                       <button
                         key={i}
                         type="button"
                         onClick={() => selectSuggestion(sugg)}
                         className="w-full text-left px-4 py-3 text-[13px] border-b border-white/5 hover:bg-white/5 active:bg-white/10 transition-colors flex items-start gap-3 last:border-0"
                       >
                         <Search className="w-4 h-4 text-text-muted mt-0.5 shrink-0" />
                         <span className="text-cream line-clamp-2">{sugg.display_name}</span>
                       </button>
                     ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {location && (
                <p className="text-[11px] text-green-400 mt-2 flex items-center gap-1">
                  ✓ Location detected: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={name.length < 2 || address.length < 3}
              className="mt-4 w-full bg-primary text-white rounded-[20px] p-4 font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_10px_30px_rgba(255,107,0,0.3)] disabled:opacity-50 disabled:shadow-none active:scale-[0.98] transition-all"
            >
              {initialData ? 'Save Changes' : 'Start Using App'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
