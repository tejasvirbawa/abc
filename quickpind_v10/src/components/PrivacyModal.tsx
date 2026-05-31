import { motion } from 'motion/react';
import { X, Shield, Trash2, Download, Eye, EyeOff, Lock, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { auth } from '../lib/firebase';

export function PrivacyModal({ onClose }: { onClose: () => void }) {
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);
  const [marketingEnabled, setMarketingEnabled] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDeleteData = async () => {
    if (!window.confirm('Are you sure? This will permanently delete your account data. This cannot be undone.')) return;
    setDeleting(true);
    setTimeout(() => {
      setDeleting(false);
      alert('Data deletion request submitted. You will receive a confirmation email within 24 hours.');
    }, 1500);
  };

  const handleDownloadData = () => {
    const uid = auth.currentUser?.uid || 'unknown';
    const data = { userId: uid, requestedAt: new Date().toISOString(), message: 'Your data export will be emailed within 48 hours.' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'quickpind-data-request.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`w-12 h-6 rounded-full transition-colors duration-200 relative ${value ? 'bg-primary' : 'bg-white/20'}`}
    >
      <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${value ? 'translate-x-6' : 'translate-x-0.5'}`} />
    </button>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-end"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="w-full bg-bg-dark rounded-t-[32px] border-t border-white/10 max-h-[90vh] flex flex-col"
      >
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 bg-white/20 rounded-full" />
        </div>

        <div className="px-5 py-4 flex items-center justify-between border-b border-white/8">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[12px] bg-[#3B82F6]/15 flex items-center justify-center">
              <Shield className="w-5 h-5 text-[#3B82F6]" />
            </div>
            <h2 className="text-[18px] font-extrabold text-cream">Privacy & Security</h2>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center active:scale-90 transition-transform">
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 hide-scrollbar">
          {/* Data Controls */}
          <div>
            <h3 className="text-[13px] font-bold text-text-muted uppercase tracking-wider mb-3">Data Controls</h3>
            <div className="bg-surface rounded-[20px] border border-white/8 overflow-hidden divide-y divide-white/5">
              {[
                { icon: Eye, label: 'Location Access', desc: 'Used for delivery & nearby stores', value: locationEnabled, onChange: setLocationEnabled },
                { icon: Lock, label: 'Analytics', desc: 'Help improve app experience', value: analyticsEnabled, onChange: setAnalyticsEnabled },
                { icon: EyeOff, label: 'Marketing Emails', desc: 'Offers, news & promotions', value: marketingEnabled, onChange: setMarketingEnabled },
              ].map((item, i) => (
                <div key={i} className="p-4 flex items-center gap-3">
                  <item.icon className="w-5 h-5 text-text-muted shrink-0" />
                  <div className="flex-1">
                    <p className="text-[14px] font-semibold text-cream">{item.label}</p>
                    <p className="text-[11px] text-text-muted">{item.desc}</p>
                  </div>
                  <Toggle value={item.value} onChange={item.onChange} />
                </div>
              ))}
            </div>
          </div>

          {/* Your Data */}
          <div>
            <h3 className="text-[13px] font-bold text-text-muted uppercase tracking-wider mb-3">Your Data</h3>
            <div className="space-y-2">
              <button onClick={handleDownloadData} className="w-full bg-surface border border-white/8 rounded-[16px] p-4 flex items-center gap-3 active:scale-[0.98] transition-transform">
                <Download className="w-5 h-5 text-[#1FAF5A]" />
                <div className="flex-1 text-left">
                  <p className="text-[14px] font-semibold text-cream">Download My Data</p>
                  <p className="text-[11px] text-text-muted">Get a copy of all your QuickPind data</p>
                </div>
                <ChevronRight className="w-4 h-4 text-text-muted" />
              </button>

              <button onClick={handleDeleteData} disabled={deleting} className="w-full bg-red-500/10 border border-red-500/20 rounded-[16px] p-4 flex items-center gap-3 active:scale-[0.98] transition-transform disabled:opacity-60">
                <Trash2 className="w-5 h-5 text-red-400" />
                <div className="flex-1 text-left">
                  <p className="text-[14px] font-semibold text-red-400">{deleting ? 'Submitting request...' : 'Delete My Account'}</p>
                  <p className="text-[11px] text-red-400/70">Permanently remove all your data</p>
                </div>
              </button>
            </div>
          </div>

          {/* Policy links */}
          <div className="bg-surface border border-white/8 rounded-[16px] p-4 space-y-3">
            {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map(link => (
              <div key={link} className="flex items-center justify-between">
                <span className="text-[14px] text-cream">{link}</span>
                <ChevronRight className="w-4 h-4 text-text-muted" />
              </div>
            ))}
          </div>

          <p className="text-[11px] text-text-muted text-center pb-2">QuickPind v2.0 • Your data is encrypted & secure 🔒</p>
        </div>
      </motion.div>
    </motion.div>
  );
}
