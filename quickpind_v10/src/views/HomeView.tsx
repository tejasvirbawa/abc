import { QuickHeader }       from '../components/QuickHeader';
import { PromoCarousel }     from '../components/PromoCarousel';
import { CategoryGrid }      from '../components/CategoryGrid';
import { BlinkitFlashDeals } from '../components/BlinkitFlashDeals';
import { BlinkitCategories } from '../components/BlinkitCategories';

function SectionLabel({ title, subtitle, action }: {
  title: string; subtitle?: string; action?: string;
}) {
  return (
    <div className="px-5 mb-4 flex items-end justify-between">
      <div>
        <h2 className="font-display font-semibold text-[16px] text-[#111] leading-tight">{title}</h2>
        {subtitle && <p className="text-[12px] text-[#888] font-body mt-0.5">{subtitle}</p>}
      </div>
      {action && (
        <button className="text-[12px] font-semibold text-[#0c831f] shrink-0 ml-4">{action}</button>
      )}
    </div>
  );
}

export function HomeView({ onStoreSelect, onOpenSearch, onCategorySelect, onOpenProfile, userProfile }: {
  onStoreSelect:(id:string)=>void; onOpenSearch:()=>void;
  onCategorySelect:(c:string)=>void; onOpenProfile:()=>void;
  userProfile:{ name:string; address:string; isAutoDetected:boolean };
}) {
  return (
    <div className="h-full bg-[#f7f7f7] flex flex-col">
      <QuickHeader
        name={userProfile.name}
        address={userProfile.address}
        onProfileClick={onOpenProfile}
        onSearchClick={onOpenSearch}
      />

      <div className="flex-1 overflow-y-auto hide-scrollbar pb-28">

        {/* ─── Banner ─────────────────────────── */}
        <div className="bg-white pt-5">
          <PromoCarousel />
        </div>

        {/* ─── Thin separator ─────────────────── */}
        <div className="h-2 bg-[#f7f7f7]" />

        {/* ─── Categories ─────────────────────── */}
        <div className="bg-white py-5">
          <SectionLabel title="Shop by category" />
          <CategoryGrid onCategorySelect={onCategorySelect} />
        </div>

        {/* ─── Thin separator ─────────────────── */}
        <div className="h-2 bg-[#f7f7f7]" />

        {/* ─── Deals ──────────────────────────── */}
        <div className="bg-white py-5">
          <BlinkitFlashDeals onCategorySelect={onCategorySelect} />
        </div>

        {/* ─── Thin separator ─────────────────── */}
        <div className="h-2 bg-[#f7f7f7]" />

        {/* ─── Browse ─────────────────────────── */}
        <div className="bg-white pt-5 pb-2">
          <SectionLabel title="Browse all" subtitle="Explore every category" />
          <BlinkitCategories onCategorySelect={onCategorySelect} />
        </div>

        {/* ─── Footer trust ───────────────────── */}
        <div className="h-2 bg-[#f7f7f7]" />
        <div className="bg-white px-5 py-6">
          <div className="flex items-stretch gap-0">
            {[
              { icon:'⚡', label:'10 min delivery' },
              { icon:'🌱', label:'Farm fresh' },
              { icon:'↩️', label:'Easy returns' },
            ].map((t,i)=>(
              <div key={i} className={`flex-1 flex flex-col items-center gap-2 ${i>0?'border-l border-[#f3f3f3]':''}`}>
                <span className="text-[22px] leading-none">{t.icon}</span>
                <span className="text-[11px] font-semibold text-[#888] text-center leading-tight">{t.label}</span>
              </div>
            ))}
          </div>
          <p className="text-center text-[10.5px] text-[#c4c4c4] mt-5 font-body">
            QuickPind · Happiness in 10 minutes
          </p>
        </div>

      </div>
    </div>
  );
}
