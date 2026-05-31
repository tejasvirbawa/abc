import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, ArrowRight, Loader2 } from 'lucide-react';
import { auth } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, OAuthProvider } from 'firebase/auth';

// Floating vegetable icons for background decoration
const FLOATERS = [
  { emoji:'🥦', x:8,  y:12, size:28, delay:0    },
  { emoji:'🍅', x:78, y:8,  size:22, delay:0.4  },
  { emoji:'🥕', x:88, y:35, size:18, delay:0.8  },
  { emoji:'🌽', x:5,  y:55, size:24, delay:1.2  },
  { emoji:'🥑', x:82, y:68, size:20, delay:0.6  },
  { emoji:'🍋', x:12, y:78, size:18, delay:1.0  },
  { emoji:'🧅', x:70, y:82, size:16, delay:1.4  },
  { emoji:'🫚', x:45, y:5,  size:14, delay:1.8  },
];

export function LoginView({ onLogin }: { onLogin: (uid: string) => void }) {
  const [busy, setBusy]   = useState(false);
  const [err, setErr]     = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setTimeout(() => setMounted(true), 80); }, []);

  const login = async (provider: any) => {
    setBusy(true); setErr(null);
    try {
      const res = await signInWithPopup(auth, provider);
      onLogin(res.user.uid);
    } catch (e: any) {
      if (e.code === 'auth/unauthorized-domain') {
        setErr(`Add "${window.location.hostname}" to Firebase → Authentication → Authorized domains.`);
      } else if (e.code?.includes('not-allowed') || e.code?.includes('restricted')) {
        setErr('Enable this sign-in method in Firebase Console → Authentication → Sign-in method.');
      } else {
        setErr(e.message || 'Sign-in failed. Please try again.');
      }
    } finally { setBusy(false); }
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden select-none"
      style={{ background: 'linear-gradient(160deg, #0a1a0c 0%, #0c2710 40%, #081a09 100%)' }}>

      {/* ── Ambient glow blobs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute rounded-full opacity-20"
          style={{ width:320, height:320, top:'-80px', left:'-60px',
            background:'radial-gradient(circle, #22c55e 0%, transparent 70%)' }} />
        <div className="absolute rounded-full opacity-15"
          style={{ width:260, height:260, bottom:'80px', right:'-40px',
            background:'radial-gradient(circle, #16a34a 0%, transparent 70%)' }} />
        <div className="absolute rounded-full opacity-10"
          style={{ width:200, height:200, top:'40%', left:'30%',
            background:'radial-gradient(circle, #4ade80 0%, transparent 70%)' }} />
      </div>

      {/* ── Floating food emojis ── */}
      <div className="absolute inset-0 pointer-events-none">
        {FLOATERS.map((f, i) => (
          <motion.span key={i}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: mounted ? 0.18 : 0, scale: mounted ? 1 : 0.5,
              y: mounted ? [0, -8, 0] : 0 }}
            transition={{ opacity:{ duration:0.6, delay:f.delay },
              scale:{ duration:0.5, delay:f.delay },
              y:{ duration:3+i*0.4, repeat:Infinity, ease:'easeInOut', delay:f.delay } }}
            style={{ position:'absolute', left:`${f.x}%`, top:`${f.y}%`,
              fontSize:f.size, lineHeight:1 }}>
            {f.emoji}
          </motion.span>
        ))}
      </div>

      {/* ── Mesh grid overlay ── */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
        style={{ backgroundImage:`linear-gradient(rgba(255,255,255,0.5) 1px,transparent 1px),
          linear-gradient(90deg,rgba(255,255,255,0.5) 1px,transparent 1px)`,
          backgroundSize:'40px 40px' }} />

      {/* ── Top wordmark ── */}
      <motion.div
        initial={{ opacity:0, y:-20 }}
        animate={{ opacity:mounted?1:0, y:mounted?0:-20 }}
        transition={{ duration:0.6, delay:0.1 }}
        className="relative z-10 px-6 pt-14 pb-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-[8px] flex items-center justify-center"
            style={{ background:'linear-gradient(135deg,#22c55e,#16a34a)' }}>
            <span style={{ fontSize:16 }}>⚡</span>
          </div>
          <span className="font-display font-bold text-[18px] text-white tracking-[-0.3px]">QuickPind</span>
        </div>
      </motion.div>

      {/* ── Hero section ── */}
      <div className="relative z-10 flex-1 flex flex-col justify-end px-6 pb-0">
        <motion.div
          initial={{ opacity:0, y:30 }}
          animate={{ opacity:mounted?1:0, y:mounted?0:30 }}
          transition={{ duration:0.7, delay:0.25 }}>

          {/* Big headline */}
          <div className="mb-8">
            <p className="font-display font-light text-[13px] text-green-400/80 tracking-[2px] uppercase mb-3">
              Kotkapura's own super app
            </p>
            <h1 className="font-display font-bold text-white leading-[1.1] tracking-[-1px]"
              style={{ fontSize:'clamp(34px,9vw,44px)' }}>
              Groceries
              <br />
              <span className="text-green-400">delivered</span>
              <br />
              in 10 mins
            </h1>
            <p className="text-white/40 font-body text-[15px] font-normal mt-4 leading-relaxed">
              Fresh produce, dairy, snacks, and more<br />from your neighbourhood stores.
            </p>
          </div>

          {/* Proof strip */}
          <div className="flex items-center gap-4 mb-8">
            {[['⚡','10 min'], ['🌿','Farm fresh'], ['✓','1000+ items']].map(([ic,lb],i)=>(
              <div key={i} className="flex items-center gap-1.5">
                <span className="text-[14px]">{ic}</span>
                <span className="text-white/50 text-[12px] font-medium">{lb}</span>
                {i < 2 && <div className="w-[1px] h-3 bg-white/10 ml-2" />}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* ── Auth card ── */}
      <motion.div
        initial={{ opacity:0, y:60 }}
        animate={{ opacity:mounted?1:0, y:mounted?0:60 }}
        transition={{ duration:0.65, delay:0.38, type:'spring', stiffness:120, damping:20 }}
        className="relative z-10 mx-4 mb-8 rounded-[28px] overflow-hidden"
        style={{ background:'rgba(255,255,255,0.05)', backdropFilter:'blur(24px)',
          border:'1px solid rgba(255,255,255,0.1)', boxShadow:'0 32px 64px rgba(0,0,0,0.4)' }}>

        <div className="px-6 pt-6 pb-6">
          <p className="font-display font-semibold text-white text-[17px] mb-1">Get started</p>
          <p className="text-white/40 text-[13px] mb-5">Choose how you'd like to continue</p>

          <div className="space-y-3">
            {/* Google */}
            <motion.button whileTap={{ scale:0.97 }} disabled={busy}
              onClick={() => login(new GoogleAuthProvider())}
              className="w-full flex items-center gap-3 px-5 py-4 rounded-[18px] font-semibold text-[15px] text-[#111] relative overflow-hidden transition-transform"
              style={{ background:'#ffffff', boxShadow:'0 2px 16px rgba(0,0,0,0.25)' }}>
              {busy ? (
                <Loader2 className="w-5 h-5 animate-spin text-[#888] mx-auto" />
              ) : (
                <>
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285f4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34a853"/>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#fbbc05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#ea4335"/>
                  </svg>
                  <span className="flex-1 text-left">Continue with Google</span>
                  <ArrowRight className="w-4 h-4 text-[#ccc]" />
                </>
              )}
            </motion.button>

            {/* Apple */}
            <motion.button whileTap={{ scale:0.97 }} disabled={busy}
              onClick={() => login(new OAuthProvider('apple.com'))}
              className="w-full flex items-center gap-3 px-5 py-4 rounded-[18px] font-semibold text-[15px] text-white relative overflow-hidden transition-transform"
              style={{ background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.12)' }}>
              <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 shrink-0">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              <span className="flex-1 text-left">Continue with Apple</span>
              <ArrowRight className="w-4 h-4 text-white/30" />
            </motion.button>

            {/* Divider */}
            <div className="flex items-center gap-3 py-1">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-white/25 text-[11px] font-medium tracking-widest uppercase">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Guest */}
            <motion.button whileTap={{ scale:0.97 }} disabled={busy}
              onClick={() => onLogin('guest_user')}
              className="w-full py-3.5 rounded-[18px] font-semibold text-[14px] text-white/60 transition-colors"
              style={{ border:'1px dashed rgba(255,255,255,0.15)' }}>
              Browse as guest
            </motion.button>
          </div>

          {/* Error */}
          <AnimatePresence>
            {err && (
              <motion.div initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0 }}
                className="mt-4 flex items-start gap-2 rounded-[14px] px-4 py-3 text-[12px] leading-relaxed"
                style={{ background:'rgba(239,68,68,0.12)', border:'1px solid rgba(239,68,68,0.2)', color:'#fca5a5' }}>
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{err}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity:0 }} animate={{ opacity: mounted ? 1 : 0 }}
        transition={{ delay:0.9 }}
        className="relative z-10 text-center text-white/20 text-[11px] pb-6 px-6 font-body">
        By continuing you agree to our Terms & Privacy Policy
      </motion.p>
    </div>
  );
}
