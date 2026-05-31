export function RewardCard() {
  return (
    <div className="glass-panel rounded-[32px] p-6 relative overflow-hidden group">
      <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/30 transition-all duration-500"></div>

      <div className="flex justify-between items-end mb-4 relative z-10">
        <div>
          <span className="text-[10px] sm:text-xs font-bold text-secondary tracking-[0.1em] uppercase mb-1 block">Status</span>
          <h3 className="text-xl font-semibold text-primary">QuickPind Gold</h3>
        </div>
        <div className="text-right flex items-baseline">
          <span className="text-2xl font-bold text-on-background">1,240</span>
          <span className="text-xs font-semibold text-on-surface-variant ml-1 tracking-wide">Pts</span>
        </div>
      </div>

      <div className="h-2.5 w-full bg-surface-variant rounded-full overflow-hidden mt-4 border border-white/5 relative z-10">
        <div className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full" style={{ width: '75%' }}></div>
      </div>
      <p className="text-xs font-semibold tracking-wide text-on-surface-variant mt-3 text-right relative z-10">260 to Platinum</p>
    </div>
  );
}
