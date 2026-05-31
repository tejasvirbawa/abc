import { motion, AnimatePresence } from 'motion/react';
import { Home, Search, ShoppingCart, User } from 'lucide-react';
import { useCart } from '../context/CartContext';

const VISIBLE = new Set(['home','checkout','search','profile','category','categoryProducts']);

export function QuickBottomNav({ currentView, onTabChange }: {
  currentView: string; onTabChange:(v:string)=>void;
}) {
  const { totalQuantity, totalPrice } = useCart();
  if (!VISIBLE.has(currentView)) return null;

  const tabs = [
    { id:'home',     Icon:Home,         label:'Home'    },
    { id:'search',   Icon:Search,       label:'Search'  },
    { id:'checkout', Icon:ShoppingCart,  label:'Cart', badge:totalQuantity||0 },
    { id:'profile',  Icon:User,         label:'Account' },
  ];

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 pointer-events-none"
      style={{ maxWidth:430, margin:'0 auto' }}>

      {/* Cart pill — Zomato style */}
      <AnimatePresence>
        {totalQuantity > 0 && (
          <motion.div
            initial={{ y:80, opacity:0 }} animate={{ y:0, opacity:1 }} exit={{ y:80, opacity:0 }}
            transition={{ type:'spring', stiffness:300, damping:28 }}
            className="mx-3 mb-2 pointer-events-auto"
          >
            <motion.button whileTap={{ scale:0.97 }} onClick={() => onTabChange('checkout')}
              className="w-full flex items-center justify-between px-5 py-3.5 rounded-[16px] text-white relative overflow-hidden"
              style={{ background:'linear-gradient(135deg,#0c831f 0%,#0ea829 100%)', boxShadow:'0 6px 24px rgba(12,131,31,0.42)' }}>
              {/* Shimmer sweep */}
              <motion.div
                className="absolute inset-0 opacity-20"
                style={{ background:'linear-gradient(90deg,transparent 0%,white 50%,transparent 100%)', width:'40%' }}
                animate={{ x:['-40%','140%'] }}
                transition={{ repeat:Infinity, duration:2.4, ease:'linear', repeatDelay:1.2 }}
              />
              <div className="flex items-center gap-3 z-10">
                <div className="w-8 h-8 rounded-[10px] bg-white/20 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <p className="font-display text-[13px] font-semibold text-white leading-tight">
                    {totalQuantity} item{totalQuantity!==1?'s':''} added
                  </p>
                  <p className="font-body text-[11px] text-white/60 leading-tight">Tap to checkout</p>
                </div>
              </div>
              <div className="flex items-center gap-1 z-10">
                <span className="font-display text-[15px] font-bold text-white">₹{totalPrice}</span>
                <span className="text-[18px] text-white/70 font-light ml-1">›</span>
              </div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tab bar */}
      <nav className="bg-white pointer-events-auto"
        style={{ boxShadow:'0 -1px 0 #e6e6e6, 0 -4px 16px rgba(0,0,0,0.07)' }}>
        <div className="flex items-center justify-around px-2 pt-2 pb-3">
          {tabs.map(({ id, Icon, label, badge }) => {
            const active = currentView === id;
            return (
              <motion.button key={id} whileTap={{ scale:0.82 }} onClick={() => onTabChange(id)}
                className="flex flex-col items-center gap-1 flex-1 py-1 relative min-w-0">
                {active && (
                  <motion.div layoutId="nav-pill"
                    className="absolute -top-2 inset-x-4 h-0.5 rounded-full bg-[#0c831f]"
                    transition={{ type:'spring', stiffness:340, damping:30 }} />
                )}
                <div className="relative">
                  <Icon
                    className="w-5.5 h-5.5 transition-colors"
                    style={{ color: active ? '#0c831f' : '#afafaf' }}
                    strokeWidth={active ? 2.5 : 1.8}
                  />
                  {(badge||0) > 0 && (
                    <motion.span initial={{ scale:0 }} animate={{ scale:1 }}
                      className="absolute -top-2 -right-2.5 min-w-[16px] h-4 bg-[#d32f2f] text-white text-[9px] font-black flex items-center justify-center rounded-full px-1">
                      {(badge||0) > 9 ? '9+' : badge}
                    </motion.span>
                  )}
                </div>
                <span className="font-body text-[10px] font-medium truncate"
                  style={{ color: active ? '#0c831f' : '#afafaf' }}>
                  {label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
