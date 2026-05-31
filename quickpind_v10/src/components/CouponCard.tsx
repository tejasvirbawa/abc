import React from 'react';
import { Copy } from 'lucide-react';

interface CouponCardProps {
  title: string;
  description: string;
  discountMain: string;
  discountSub: string;
  code: string;
  icon: React.ReactNode;
  iconContainerColor: string;
  codeColor: string;
  onCopy: () => void;
}

export function CouponCard({
  title, description, discountMain, discountSub, code, icon, iconContainerColor, codeColor, onCopy
}: CouponCardProps) {
  return (
    <div className="glass-panel rounded-[24px] flex overflow-hidden relative group">
      <div className="w-[35%] bg-surface-variant/40 p-4 flex flex-col justify-center items-center border-r-[1.5px] border-dashed border-white/10 relative">
        <div className="absolute -top-3 -right-3 w-6 h-6 bg-background rounded-full border-b-[1.5px] border-l-[1.5px] border-white/10"></div>
        <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-background rounded-full border-t-[1.5px] border-l-[1.5px] border-white/10"></div>

        <div className={`w-12 h-12 ${iconContainerColor} rounded-full flex items-center justify-center mb-3 shadow-inner`}>
          {icon}
        </div>
        <span className="text-xl font-bold text-on-background text-center leading-tight">
          {discountMain}
          <br />
          <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant">{discountSub}</span>
        </span>
      </div>

      <div className="w-[65%] p-5 flex flex-col justify-between z-10">
        <div>
          <h4 className="text-[15px] font-bold text-on-surface tracking-wide">{title}</h4>
          <p className="text-on-surface-variant text-xs mt-1.5 leading-relaxed pr-2">{description}</p>
        </div>

        <div className="mt-5 flex items-center justify-between bg-surface-dim/60 rounded-xl p-1.5 border border-white/5">
          <span className={`text-sm font-bold tracking-widest pl-3 uppercase ${codeColor}`}>{code}</span>
          <button
            onClick={onCopy}
            aria-label="Copy code"
            className="bg-white/5 hover:bg-white/15 p-2 rounded-lg transition-colors active:scale-95 cursor-pointer"
          >
            <Copy className="text-on-surface w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
