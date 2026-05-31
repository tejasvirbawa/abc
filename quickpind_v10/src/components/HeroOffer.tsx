import { Flame, Timer } from 'lucide-react';

export function HeroOffer() {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-1">
        <Flame className="fill-primary text-primary w-6 h-6" />
        <h3 className="text-xl font-semibold text-on-background">Offer of the Day</h3>
      </div>
      <div className="glass-panel rounded-[32px] overflow-hidden group cursor-pointer relative shadow-lg shadow-black/50 border border-white/10">
        <div
          className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105 opacity-60 mix-blend-luminosity"
          style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuCelUCFyQAsvyGfQ5iDNKV6QroKkd32CEuUsmLjoDSkCRLBM_RZJDrMIQymjWc9otpFYOeACu5j4QAxUX93Uin7oqIi-pNi3e3hhcSShYkAgHbYgr6vipcKAuKotPfv8WMKBaqkyJCNqx2NlWNwRXzvu6aNk1Rta4PLFz3dQ10HBSMGGtLPz25u9vY6mTJaA4wa3mjASYcKNA_sPFVOCIL0BYKZSigsQbsvMt_RFL6DU7VJewxJ7gzY57Urx-KSSZUHRkoVIXTt0VM')" }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/80 to-transparent"></div>

        <div className="relative p-6 pt-[140px] flex flex-col items-start w-full">
          <div className="flex gap-2 mb-5">
            <span className="bg-secondary text-on-secondary px-3 py-1.5 rounded-full text-[11px] font-bold tracking-wider shadow-[0_0_15px_rgba(125,219,138,0.4)]">
              50% OFF
            </span>
            <span className="bg-surface-dim/80 backdrop-blur-md border border-white/10 text-on-surface px-3 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5" />
              Ends in 04:22:10
            </span>
          </div>
          <h4 className="text-4xl font-extrabold tracking-tight text-on-background mb-3 leading-none">Puri Sweets<br />Dhoda</h4>
          <p className="text-on-surface-variant text-sm md:text-base mb-6 max-w-sm leading-relaxed pr-4">
            Experience the authentic taste of Kotkapura's legendary white gold heritage.
          </p>
          <button className="bg-primary text-on-primary-container text-sm font-bold tracking-wide px-7 py-3.5 rounded-full hover:bg-primary-container hover:text-white transition-colors shadow-[0_0_20px_rgba(255,182,147,0.3)] active:scale-95 duration-200">
            Claim Offer Now
          </button>
        </div>
      </div>
    </section>
  );
}
