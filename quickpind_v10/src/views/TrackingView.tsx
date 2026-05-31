import { motion } from 'motion/react';
import { PhoneCall, CheckCircle2, Clock, ShieldCheck, MapPin, RotateCcw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { subscribeToOrder } from '../lib/firestore-repo-extended';
import { Order } from '../types';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', desc: 'Waiting for store confirmation' },
  { key: 'accepted', label: 'Order Accepted', desc: 'Store has confirmed your order' },
  { key: 'preparing', label: 'Preparing', desc: 'Your food is being prepared' },
  { key: 'picked_up', label: 'Picked Up', desc: 'Driver collected your order' },
  { key: 'on_the_way', label: 'On the Way', desc: 'Driver is heading to you' },
  { key: 'delivered', label: 'Delivered!', desc: 'Enjoy your order 🎉' },
];

function getStepIndex(status: string) {
  const map: Record<string, number> = {
    pending: 0,
    accepted: 1,
    preparing: 2,
    picked_up: 3,
    on_the_way: 4,
    delivered: 5,
    cancelled: -1,
  };
  return map[status] ?? 0;
}

export function TrackingView({ orderId, onGoHome }: { orderId: string; onGoHome: () => void }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [otp, setOtp] = useState('----');

  useEffect(() => {
    if (!orderId) return;
    const unsub = subscribeToOrder(orderId, (o) => {
      if (o) {
        setOrder(o);
        if (o.deliveryOtp) setOtp(o.deliveryOtp);
      }
    });
    return () => unsub();
  }, [orderId]);

  const stepIndex = order ? getStepIndex(order.status) : 0;
  const isDelivered = order?.status === 'delivered';
  const isCancelled = order?.status === 'cancelled';

  const headline = isCancelled
    ? 'Order Cancelled'
    : !order
    ? 'Loading...'
    : STATUS_STEPS[stepIndex]?.label || 'Processing';

  const subline = isCancelled
    ? 'Your order has been cancelled'
    : !order
    ? 'Connecting to order...'
    : STATUS_STEPS[stepIndex]?.desc || '';

  const estimatedMins = order ? Math.max(10, 40 - stepIndex * 7) : 30;

  return (
    <div className="h-full bg-surface overflow-hidden relative flex flex-col text-cream">
      {/* Animated Map Background */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{
        backgroundImage: `radial-gradient(circle at 50% 50%, rgba(255,107,0,0.1) 0%, transparent 60%), url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+PGRlZnM+PHBhdHRlcm4gaWQ9InBhdHRlcm4iIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0ibSAwIDIwIEwgNDAgMjAiIHN0cm9rZT0iIzMzMyIgc3Ryb2tlLXdpZHRoPSIwLjUiLz48cGF0aCBkPSJtIDIwIDAgTCAyMCA0MCIgc3Ryb2tlPSIjMzMzIiBzdHJva2Utd2lkdGg9IjAuNSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNwYXR0ZXJuKSIvPjwvc3ZnPg==')`,
        backgroundSize: 'cover',
      }}></div>

      {/* Animated Route (visible on_the_way) */}
      {order?.status === 'on_the_way' && (
        <svg className="absolute inset-0 w-full h-full z-0 pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
          <motion.path
            d="M 20 80 Q 40 50 80 20"
            fill="none"
            stroke="#1FAF5A"
            strokeWidth="2"
            strokeDasharray="4 4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, ease: 'easeInOut' }}
            className="opacity-30"
          />
          <g fill="#ff6b00">
            <path d="M -2 2 L 0 -3 L 2 2 Z" />
            <circle r="3" fill="#ff6b00" opacity="0.3" className="animate-ping" />
            <animateMotion dur="5s" repeatCount="indefinite" path="M 20 80 Q 40 50 80 20" rotate="auto" />
          </g>
        </svg>
      )}

      <div className="relative z-10 flex-1 flex flex-col pt-12 px-5 gap-5">
        {/* Status Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${isCancelled ? 'bg-red-600' : isDelivered ? 'bg-green-600' : 'bg-primary'} text-white rounded-[24px] p-6 shadow-[0_10px_40px_rgba(255,107,0,0.3)] relative overflow-hidden transition-colors duration-500`}
        >
          <div className="absolute -right-4 -top-4 opacity-20">
            <CheckCircle2 className="w-32 h-32" />
          </div>
          <h1 className="text-3xl font-black mb-1">{headline}</h1>
          <p className="font-semibold text-white/90">{subline}</p>

          <div className="mt-5 bg-black/20 rounded-xl p-4 flex items-center justify-between backdrop-blur-md">
            {!isDelivered && !isCancelled ? (
              <>
                <div>
                  <p className="text-white/70 text-xs font-bold uppercase tracking-wider mb-0.5">Delivery OTP</p>
                  <p className="text-2xl font-black tracking-[0.2em]">{otp}</p>
                </div>
                <div className="text-right">
                  <p className="text-white/70 text-xs font-bold uppercase tracking-wider mb-0.5">Estimated</p>
                  <p className="text-2xl font-black">{estimatedMins} min</p>
                </div>
              </>
            ) : isDelivered ? (
              <div className="w-full text-center">
                <p className="text-xl font-black">✓ Order Delivered</p>
                <p className="text-white/70 text-sm mt-1">Thank you for ordering with QuickPind!</p>
              </div>
            ) : (
              <div className="w-full text-center">
                <p className="text-xl font-black">Order Cancelled</p>
                <p className="text-white/70 text-sm mt-1">Refund will be processed if applicable</p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Progress Steps */}
        {!isCancelled && (
          <div className="bg-surface/80 backdrop-blur-md border border-white/10 rounded-[24px] p-5 shadow-xl">
            <h3 className="font-bold text-[15px] mb-4 flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary" /> Order Progress
            </h3>
            <div className="space-y-0">
              {STATUS_STEPS.map((step, i) => {
                const isDone = i <= stepIndex;
                const isCurrent = i === stepIndex;
                return (
                  <div key={step.key} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${isDone ? 'bg-green-500 border-green-500' : 'bg-surface-light border-white/20'}`}>
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-white fill-white" />
                        ) : (
                          <div className={`w-2.5 h-2.5 rounded-full ${isCurrent ? 'bg-primary animate-pulse' : 'bg-white/20'}`} />
                        )}
                      </div>
                      {i < STATUS_STEPS.length - 1 && (
                        <div className={`w-0.5 h-8 ${i < stepIndex ? 'bg-green-500' : 'bg-white/10'} transition-all`} />
                      )}
                    </div>
                    <div className="pb-6 pt-1">
                      <p className={`font-bold text-[14px] ${isDone ? 'text-cream' : 'text-text-muted'}`}>{step.label}</p>
                      {isCurrent && <p className="text-[12px] text-primary mt-0.5">{step.desc}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Order Details */}
        {order && (
          <div className="bg-surface/80 backdrop-blur-md border border-white/10 rounded-[24px] p-5 shadow-xl">
            <h3 className="font-bold text-[14px] mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-primary" /> Order #{orderId.slice(-6).toUpperCase()}
            </h3>
            <div className="space-y-1.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-text-muted">Store</span>
                <span className="font-medium">{order.storeName || 'Store'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Total</span>
                <span className="font-bold">₹{order.total}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-muted">Payment</span>
                <span className="font-medium capitalize">{order.paymentMethod}</span>
              </div>
              {order.customerAddress && (
                <div className="flex gap-2 pt-1">
                  <MapPin className="w-3.5 h-3.5 text-text-muted shrink-0 mt-0.5" />
                  <span className="text-text-muted text-[12px]">{order.customerAddress}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="relative z-10 px-5 pb-8 pt-4 space-y-3">
        {isDelivered ? (
          <button
            onClick={onGoHome}
            className="w-full bg-green-600 text-white rounded-[20px] p-4 font-extrabold text-lg shadow-xl active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-5 h-5" /> Order Again
          </button>
        ) : (
          <button
            onClick={onGoHome}
            className="w-full bg-surface border border-white/10 text-cream rounded-[20px] p-4 font-bold text-[15px] active:scale-[0.98] transition-transform"
          >
            Back to Home
          </button>
        )}
      </div>
    </div>
  );
}
