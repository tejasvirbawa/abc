/**
 * ImageMigrationPanel
 * Shows inside the Admin view. One-tap to migrate all product images
 * from Unsplash → Firebase Storage, no CLI needed.
 */
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ImageIcon, CheckCircle2, AlertCircle, Loader2, RefreshCw, CloudUpload } from 'lucide-react';
import {
  runImageMigration, isMigrationDone, resetMigration, MigrationStatus,
} from '../lib/imageMigration';

export function ImageMigrationPanel() {
  const [status, setStatus] = useState<MigrationStatus | null>(null);
  const [alreadyDone, setAlreadyDone] = useState(false);

  useEffect(() => {
    setAlreadyDone(isMigrationDone());
  }, []);

  const startMigration = () => {
    setStatus({ total: 0, done: 0, running: true, complete: false, lastItem: 'Starting…', error: null });
    runImageMigration(setStatus);
  };

  const pct = status && status.total > 0 ? Math.round((status.done / status.total) * 100) : 0;

  return (
    <div className="bg-white rounded-[20px] border border-[#e8e8e8] overflow-hidden mb-4"
      style={{ boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
      {/* Header */}
      <div className="px-5 py-4 flex items-center gap-3 border-b border-[#f0f0f0]">
        <div className="w-10 h-10 rounded-[14px] bg-[#e8f5e9] flex items-center justify-center shrink-0">
          <CloudUpload className="w-5 h-5 text-[#0c831f]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-[15px] text-[#1a1a1a]">Image Migration</p>
          <p className="text-[12px] text-[#666] mt-0.5">Unsplash → Firebase Storage (auto)</p>
        </div>
        {alreadyDone && !status?.running && (
          <button onClick={() => { resetMigration(); setAlreadyDone(false); setStatus(null); }}
            className="p-2 rounded-full bg-[#f2f2f7] active:scale-90">
            <RefreshCw className="w-4 h-4 text-[#666]" />
          </button>
        )}
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Status text */}
        <AnimatePresence mode="wait">
          {!status && !alreadyDone && (
            <motion.p key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="text-[13px] text-[#666] leading-relaxed">
              Downloads all product images from Unsplash and stores them permanently in Firebase Storage.
              One-time operation — takes 2–5 minutes depending on product count.
            </motion.p>
          )}
          {alreadyDone && !status?.running && (
            <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-center gap-2 bg-[#e8f5e9] border border-[#a5d6a7] rounded-[14px] px-4 py-3">
              <CheckCircle2 className="w-5 h-5 text-[#0c831f] shrink-0" />
              <p className="text-[13px] font-semibold text-[#0c831f]">All images already in Firebase Storage ✓</p>
            </motion.div>
          )}
          {status?.error && (
            <motion.div key="err" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="flex items-start gap-2 bg-[#fef2f2] border border-[#fecaca] rounded-[14px] px-4 py-3">
              <AlertCircle className="w-5 h-5 text-[#e53935] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[#e53935] font-medium">{status.error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress bar */}
        {status && (status.running || status.complete) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-[#666] font-medium truncate pr-2">{status.lastItem}</span>
              <span className="font-bold text-[#0c831f] shrink-0">{pct}%</span>
            </div>
            <div className="h-2 bg-[#f0f0f0] rounded-full overflow-hidden">
              <motion.div className="h-full bg-[#0c831f] rounded-full"
                animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#999]">
              <span>{status.done} of {status.total} images</span>
              {status.running && <span className="flex items-center gap-1"><Loader2 className="w-3 h-3 animate-spin" />Running…</span>}
              {status.complete && <span className="text-[#0c831f] font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Complete!</span>}
            </div>
          </div>
        )}

        {/* CTA */}
        {!status?.running && (
          <motion.button whileTap={{ scale: 0.97 }}
            onClick={startMigration}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-[14px] font-bold text-[14px]"
            style={{
              background: alreadyDone ? '#f2f2f7' : 'linear-gradient(135deg,#0c831f,#05a025)',
              color: alreadyDone ? '#666' : 'white',
            }}>
            <CloudUpload className="w-4 h-4" />
            {alreadyDone ? 'Re-run Migration' : status?.complete ? 'Migration Complete ✓' : 'Start Auto Migration'}
          </motion.button>
        )}
      </div>
    </div>
  );
}
