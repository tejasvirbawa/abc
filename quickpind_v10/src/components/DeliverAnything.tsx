import { Sparkles, ImagePlus, Mic } from 'lucide-react';
import { motion } from 'motion/react';

export function DeliverAnything({ onOpenGenie }: { onOpenGenie: () => void }) {
  return (
    <div className="px-5 mb-10">
      <motion.div
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        onClick={onOpenGenie}
        className="ai-gradient-border rounded-[32px] p-6 relative overflow-hidden ai-glow-bg shadow-[0_10px_50px_rgba(255,107,0,0.1)] cursor-pointer"
      >
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/20 blur-[60px] rounded-full pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-secondary/20 blur-[60px] rounded-full pointer-events-none"></div>

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2.5">
            <Sparkles className="w-5 h-5 text-[#c084fc] drop-shadow-[0_0_10px_rgba(192,132,252,0.8)]" />
            <h3 className="text-[15px] font-bold text-cream tracking-wide uppercase">QuickPind Genie</h3>
          </div>
          <h2 className="text-[28px] font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary-light to-secondary mb-3 tracking-tight">
            Deliver Anything.
          </h2>
          <p className="text-[13px] font-medium text-text-muted mb-6 max-w-[220px] leading-relaxed">
            Forgot keys? Need a specific charger? Just type, speak, or snap a photo. Let AI handle it.
          </p>

          <div className="flex items-center gap-3">
            <button className="flex-1 bg-cream text-bg-dark px-5 py-3 rounded-[18px] text-[14px] font-bold shadow-[0_0_20px_rgba(255,248,241,0.15)] hover:opacity-90 active:scale-95 transition-all outline-none">
              Type request...
            </button>
            <button className="w-12 h-12 shrink-0 rounded-[18px] glass-surface flex items-center justify-center active:scale-90 transition-transform">
              <Mic className="w-[22px] h-[22px] text-cream" />
            </button>
            <button className="w-12 h-12 shrink-0 rounded-[18px] glass-surface flex items-center justify-center active:scale-90 transition-transform">
              <ImagePlus className="w-[22px] h-[22px] text-cream" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
