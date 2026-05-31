import { motion, AnimatePresence } from 'motion/react';
import { X, Headphones, MessageCircle, Phone, Mail, ChevronDown, ChevronRight, Send, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { auth } from '../lib/firebase';
import { createNotification } from '../lib/firestore-repo-extended';

const FAQS = [
  { q: 'How long does delivery take?', a: 'Most orders are delivered within 10–30 minutes depending on your location and the store.' },
  { q: 'Can I cancel my order?', a: 'You can cancel an order within 2 minutes of placing it. After that, contact our support team for help.' },
  { q: 'How do I apply a coupon?', a: 'On the checkout screen, enter your coupon code in the "Apply Coupon" field and tap Apply.' },
  { q: 'What payment methods are accepted?', a: 'We accept UPI, credit/debit cards, net banking, and QuickPind Wallet.' },
  { q: 'How do I get a refund?', a: 'Refunds are processed within 5–7 working days to your original payment method. For wallet refunds, it takes under 1 hour.' },
  { q: 'What if an item is missing from my order?', a: 'Contact support immediately with your order ID and we will resolve it within 2 hours.' },
];

export function HelpModal({ onClose }: { onClose: () => void }) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [chatMode, setChatMode] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<{ from: 'user' | 'bot'; text: string }[]>([
    { from: 'bot', text: 'Hi! 👋 I\'m QuickPind Support. How can I help you today?' },
  ]);
  const [sending, setSending] = useState(false);

  const BOT_REPLIES: Record<string, string> = {
    cancel: 'To cancel an order, go to Your Orders → select the order → tap Cancel. You can cancel within 2 minutes of placing it.',
    refund: 'Refunds are processed within 5–7 working days. Wallet refunds take under 1 hour.',
    coupon: 'Enter your coupon code in the "Apply Coupon" section on the checkout screen.',
    delivery: 'Delivery usually takes 10–30 minutes. Express orders may be faster!',
    payment: 'We accept UPI, cards, net banking, and QuickPind Wallet.',
    missing: 'Sorry about that! Please share your order ID and we\'ll resolve it within 2 hours.',
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    const userMsg = message.trim();
    setMessage('');
    setMessages(p => [...p, { from: 'user', text: userMsg }]);
    setSending(true);

    // Simple keyword bot
    await new Promise(r => setTimeout(r, 900));
    const lower = userMsg.toLowerCase();
    let reply = 'Thanks for reaching out! Our team will get back to you shortly. For urgent issues, call us at +91 9876543210.';
    for (const [key, val] of Object.entries(BOT_REPLIES)) {
      if (lower.includes(key)) { reply = val; break; }
    }
    setMessages(p => [...p, { from: 'bot', text: reply }]);
    setSending(false);

    // Log to Firestore notifications for admin visibility
    const uid = auth.currentUser?.uid;
    if (uid) {
      createNotification({ userId: 'admin', title: 'Support Chat', body: `User (${uid.slice(0,6)}): ${userMsg}`, type: 'system', read: false }).catch(() => {});
    }
  };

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
            <div className="w-9 h-9 rounded-[12px] bg-[#A855F7]/15 flex items-center justify-center">
              <Headphones className="w-5 h-5 text-[#A855F7]" />
            </div>
            <h2 className="text-[18px] font-extrabold text-cream">Help & Support</h2>
          </div>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center active:scale-90 transition-transform">
            <X className="w-4 h-4 text-text-muted" />
          </button>
        </div>

        {/* Tab */}
        <div className="px-5 pt-4 flex gap-2">
          {['FAQs', 'Live Chat'].map((tab, i) => (
            <button
              key={tab}
              onClick={() => setChatMode(i === 1)}
              className={`flex-1 py-2.5 rounded-[14px] text-[13px] font-bold transition-all ${(!chatMode && i === 0) || (chatMode && i === 1) ? 'bg-primary text-white' : 'bg-surface text-text-muted border border-white/8'}`}
            >
              {i === 0 ? <span className="flex items-center justify-center gap-1.5"><ChevronDown className="w-3.5 h-3.5" />{tab}</span> : <span className="flex items-center justify-center gap-1.5"><MessageCircle className="w-3.5 h-3.5" />{tab}</span>}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 hide-scrollbar">
          {!chatMode ? (
            <div className="space-y-3">
              {/* Contact options */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <a href="tel:+919876543210" className="bg-surface border border-white/8 rounded-[16px] p-3 flex items-center gap-2 active:scale-95 transition-transform">
                  <Phone className="w-4 h-4 text-[#1FAF5A]" />
                  <div><p className="text-[12px] font-bold text-cream">Call Us</p><p className="text-[10px] text-text-muted">9AM–9PM</p></div>
                </a>
                <a href="mailto:support@quickpind.app" className="bg-surface border border-white/8 rounded-[16px] p-3 flex items-center gap-2 active:scale-95 transition-transform">
                  <Mail className="w-4 h-4 text-[#3B82F6]" />
                  <div><p className="text-[12px] font-bold text-cream">Email</p><p className="text-[10px] text-text-muted">24hr reply</p></div>
                </a>
              </div>

              <h3 className="text-[13px] font-bold text-text-muted uppercase tracking-wider mb-2">Frequently Asked</h3>
              {FAQS.map((faq, i) => (
                <div key={i} className="bg-surface border border-white/8 rounded-[16px] overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full p-4 flex items-start gap-3 text-left"
                  >
                    <span className="text-[14px] font-semibold text-cream flex-1">{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-text-muted shrink-0 mt-0.5 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-4 pb-4 text-[13px] text-text-muted leading-relaxed border-t border-white/5 pt-3">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col h-full" style={{ minHeight: '300px' }}>
              {/* Chat messages */}
              <div className="flex-1 space-y-3 mb-4">
                {messages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] px-4 py-2.5 rounded-[16px] text-[13px] leading-relaxed ${msg.from === 'user' ? 'bg-primary text-white rounded-tr-[4px]' : 'bg-surface border border-white/8 text-cream rounded-tl-[4px]'}`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {sending && (
                  <div className="flex justify-start">
                    <div className="bg-surface border border-white/8 px-4 py-2.5 rounded-[16px] rounded-tl-[4px]">
                      <Loader2 className="w-4 h-4 animate-spin text-text-muted" />
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="flex gap-2 pb-2">
                <input
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSend()}
                  placeholder="Type your message..."
                  className="flex-1 bg-surface border border-white/10 rounded-[14px] px-4 py-2.5 text-[14px] text-cream placeholder:text-text-muted outline-none focus:border-primary/50"
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim() || sending}
                  className="w-10 h-10 bg-primary rounded-[14px] flex items-center justify-center active:scale-90 transition-transform disabled:opacity-50"
                >
                  <Send className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
