import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Package, CheckCircle2, Store, Truck, XCircle, BarChart3, Bell, Database } from 'lucide-react';
import { db } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, Timestamp } from 'firebase/firestore';
import { createNotification } from '../lib/firestore-repo-extended';
import { ImageMigrationPanel } from '../components/ImageMigrationPanel';

const STATUS_FLOW: Record<string, string> = {
  pending: 'accepted',
  accepted: 'preparing',
  preparing: 'picked_up',
  picked_up: 'on_the_way',
  on_the_way: 'delivered',
};

const STATUS_LABEL: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pending', color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30' },
  accepted: { label: 'Accepted', color: 'text-blue-400 bg-blue-400/10 border-blue-400/30' },
  preparing: { label: 'Preparing', color: 'text-orange-400 bg-orange-400/10 border-orange-400/30' },
  picked_up: { label: 'Picked Up', color: 'text-purple-400 bg-purple-400/10 border-purple-400/30' },
  on_the_way: { label: 'On the Way', color: 'text-primary bg-primary/10 border-primary/30' },
  delivered: { label: 'Delivered', color: 'text-green-400 bg-green-400/10 border-green-400/30' },
  cancelled: { label: 'Cancelled', color: 'text-red-400 bg-red-400/10 border-red-400/30' },
};

export function AdminView({ onBack, onSeed }: { onBack: () => void; onSeed?: () => void }) {
  const [orders, setOrders] = useState<any[]>([]);
  const [initialLoad, setInitialLoad] = useState(true);
  const [tab, setTab] = useState<'live' | 'all'>('live');

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const orderData = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setOrders(orderData);

      if (!initialLoad && snapshot.docChanges().some(c => c.type === 'added')) {
        try {
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
          audio.play().catch(() => {});
          if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('New Order!', { body: 'A new order needs attention.' });
          }
        } catch {}
      }
      setInitialLoad(false);
    });
    return () => unsubscribe();
  }, [initialLoad]);

  const handleUpdateStatus = async (orderId: string, newStatus: string, order: any) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        status: newStatus,
        updatedAt: Timestamp.now(),
      });
      // Notify customer
      if (order.userId && order.userId !== 'anonymous') {
        await createNotification({
          userId: order.userId,
          title: `Order ${STATUS_LABEL[newStatus]?.label || newStatus}`,
          body: `Your order from ${order.storeName} is now ${STATUS_LABEL[newStatus]?.label || newStatus}.`,
          type: 'order',
          orderId,
          read: false,
        });
      }
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleCancel = async (orderId: string, order: any) => {
    if (!confirm('Cancel this order?')) return;
    await handleUpdateStatus(orderId, 'cancelled', order);
  };

  const liveOrders = orders.filter(o => !['delivered', 'cancelled'].includes(o.status));
  const displayOrders = tab === 'live' ? liveOrders : orders;

  const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((s, o) => s + (o.total || 0), 0);
  const todayOrders = orders.filter(o => {
    if (!o.createdAt) return false;
    const d = o.createdAt.toDate ? o.createdAt.toDate() : new Date(o.createdAt);
    return d.toDateString() === new Date().toDateString();
  });

  return (
    <div className="h-full bg-bg-dark text-cream flex flex-col relative">
      <header className="px-5 pt-6 pb-4 bg-surface border-b border-white/5 z-10 flex items-center gap-3 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full active:scale-95 bg-surface-light"><ChevronLeft className="w-6 h-6" /></button>
        <div className="flex-1">
          <h1 className="text-xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-[12px] text-primary flex items-center gap-1.5 font-bold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
            </span>
            Live Orders Feed
          </p>
        </div>
        {onSeed && (
          <button
            onClick={onSeed}
            className="p-2 rounded-full bg-primary/15 border border-primary/30 active:scale-95 transition-transform"
            title="Database Seed"
          >
            <Database className="w-5 h-5 text-primary" />
          </button>
        )}
      </header>

      {/* Image Migration Panel */}
      <div className="px-5 pt-4 shrink-0">
        <ImageMigrationPanel />
      </div>

      {/* Stats */}
      <div className="px-5 pt-2 pb-3 grid grid-cols-3 gap-3 shrink-0">
        {[
          { label: "Today's Orders", value: todayOrders.length, icon: Package, color: 'text-primary' },
          { label: 'Live Orders', value: liveOrders.length, icon: Truck, color: 'text-yellow-400' },
          { label: 'Total Revenue', value: `₹${totalRevenue}`, icon: BarChart3, color: 'text-green-400' },
        ].map(stat => (
          <div key={stat.label} className="bg-surface rounded-[16px] p-3 border border-white/5 text-center">
            <stat.icon className={`w-5 h-5 ${stat.color} mx-auto mb-1`} />
            <p className="font-extrabold text-[16px]">{stat.value}</p>
            <p className="text-[10px] text-text-muted leading-tight">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="px-5 pb-3 flex gap-2 shrink-0">
        {(['live', 'all'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-[12px] text-[13px] font-bold transition-all ${tab === t ? 'bg-primary text-white' : 'bg-surface border border-white/5 text-text-muted'}`}
          >
            {t === 'live' ? `Live (${liveOrders.length})` : `All (${orders.length})`}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-32 hide-scrollbar bg-[#0a0a0c]">
        {displayOrders.length === 0 ? (
          <div className="text-center mt-20">
            <Store className="w-16 h-16 text-text-muted/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-cream mb-2">
              {tab === 'live' ? 'No active orders' : 'No orders yet'}
            </h3>
            <p className="text-text-muted text-sm px-4">Orders will appear here in real-time.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {displayOrders.map(order => {
              const nextStatus = STATUS_FLOW[order.status];
              const statusInfo = STATUS_LABEL[order.status] || { label: order.status, color: 'text-text-muted bg-white/5 border-white/10' };
              const createdAt = order.createdAt?.toDate ? order.createdAt.toDate() : (order.createdAt ? new Date(order.createdAt) : new Date());

              return (
                <motion.div
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface rounded-[24px] border border-white/5 overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.3)]"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-bold text-[15px]">{order.customerName}</p>
                        <p className="text-text-muted text-[12px]">#{order.id.slice(-6).toUpperCase()}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                        <span className="text-[11px] text-text-muted">{createdAt.toLocaleTimeString()}</span>
                      </div>
                    </div>

                    <p className="text-text-muted text-[12px] mb-2 flex items-start gap-1">
                      <span className="shrink-0">📍</span> {order.customerAddress}
                    </p>
                    <p className="text-text-muted text-[12px] mb-3">📞 {order.phoneNumber} • {order.paymentMethod?.toUpperCase()}</p>

                    <div className="bg-surface-light rounded-[14px] p-3 mb-3">
                      {(order.items || []).map((item: any, i: number) => (
                        <p key={i} className="text-[13px] text-cream">{item.quantity}× {item.name} — ₹{item.price * item.quantity}</p>
                      ))}
                      <div className="border-t border-white/5 mt-2 pt-2 flex justify-between">
                        <span className="text-text-muted text-[13px]">Total</span>
                        <span className="font-bold text-[14px]">₹{order.total}</span>
                      </div>
                    </div>

                    {order.deliveryOtp && (
                      <p className="text-center text-[12px] text-text-muted mb-3">
                        Delivery OTP: <span className="font-bold text-cream tracking-widest">{order.deliveryOtp}</span>
                      </p>
                    )}

                    <div className="flex gap-2">
                      {nextStatus && (
                        <button
                          onClick={() => handleUpdateStatus(order.id, nextStatus, order)}
                          className="flex-1 bg-primary/20 border border-primary/40 text-primary font-bold py-2.5 rounded-[14px] text-[13px] active:scale-95 transition-transform flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Mark: {STATUS_LABEL[nextStatus]?.label || nextStatus}
                        </button>
                      )}
                      {!['delivered', 'cancelled'].includes(order.status) && (
                        <button
                          onClick={() => handleCancel(order.id, order)}
                          className="w-10 h-10 bg-red-500/10 border border-red-500/30 rounded-[14px] flex items-center justify-center active:scale-95 transition-transform shrink-0"
                        >
                          <XCircle className="w-4 h-4 text-red-400" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
