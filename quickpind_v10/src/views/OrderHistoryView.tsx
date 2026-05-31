import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Clock, ShoppingBag, Loader2, IndianRupee, RotateCcw, Package } from 'lucide-react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { useCart } from '../context/CartContext';

interface OrderItem { name: string; quantity: number; price: number; id: string; image?: string; }
interface Order {
  id: string;
  storeName: string;
  storeId: string;
  total: number;
  status: string;
  createdAt: any;
  items: OrderItem[];
  paymentMethod?: string;
  deliveryFee?: number;
}

const STATUS_COLOR: Record<string, string> = {
  pending: 'text-yellow-400',
  accepted: 'text-blue-400',
  preparing: 'text-orange-400',
  picked_up: 'text-purple-400',
  on_the_way: 'text-primary',
  delivered: 'text-green-400',
  cancelled: 'text-red-400',
};

export function OrderHistoryView({ onBack, onTrackOrder }: { onBack: () => void; onTrackOrder: (orderId: string) => void }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, clearCart } = useCart();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;
        let fetchedOrders: Order[] = [];
        try {
          const q = query(
            collection(db, 'orders'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );
          const snapshot = await getDocs(q);
          fetchedOrders = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Order[];
        } catch {
          // Composite index not ready — fallback without orderBy
          const q2 = query(collection(db, 'orders'), where('userId', '==', user.uid));
          const snapshot = await getDocs(q2);
          fetchedOrders = snapshot.docs.map(d => ({ id: d.id, ...d.data() })) as Order[];
          fetchedOrders.sort((a, b) => {
            const da = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt || 0);
            const db2 = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt || 0);
            return db2.getTime() - da.getTime();
          });
        }
        setOrders(fetchedOrders);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleReorder = (order: Order) => {
    if (!order.items?.length || !order.storeId) return;
    clearCart();
    order.items.forEach(item => {
      addToCart({
        id: item.id,
        name: item.name,
        price: item.price,
        marketPrice: item.price,
        image: item.image || '',
        isVeg: true,
        description: '',
      }, order.storeId);
    });
    alert(`Reordering ${order.items.length} items from ${order.storeName}`);
  };

  const formatDate = (ts: any) => {
    if (!ts) return '';
    const d = ts.toDate ? ts.toDate() : new Date(ts);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-full flex flex-col bg-bg-dark text-cream font-sans">
      <header className="px-5 py-6 flex items-center gap-4 bg-surface/80 glass-surface shrink-0 border-b border-white/5">
        <button onClick={onBack} className="w-10 h-10 rounded-full bg-surface-light flex items-center justify-center border border-white/10 active:scale-95 transition-transform">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Order History</h1>
          <p className="text-xs text-text-muted font-medium">{orders.length} orders total</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-32 hide-scrollbar">
        {loading ? (
          <div className="flex justify-center pt-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : orders.length === 0 ? (
          <div className="text-center pt-24 text-text-muted">
            <Package className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-xl font-bold mb-2">No orders yet</p>
            <p className="text-sm">Your order history will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const isActive = !['delivered', 'cancelled'].includes(order.status);
              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-surface border border-white/5 rounded-[24px] overflow-hidden shadow-md"
                >
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-[16px]">{order.storeName || 'Store'}</h3>
                        <p className="text-[12px] text-text-muted mt-0.5">#{order.id.slice(-6).toUpperCase()} · {formatDate(order.createdAt)}</p>
                      </div>
                      <span className={`text-[12px] font-bold capitalize ${STATUS_COLOR[order.status] || 'text-text-muted'}`}>
                        {order.status?.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="bg-surface-light rounded-[14px] px-3 py-2.5 mb-3">
                      {(order.items || []).slice(0, 3).map((item, i) => (
                        <p key={i} className="text-[13px] text-cream py-0.5">{item.quantity}× {item.name}</p>
                      ))}
                      {(order.items || []).length > 3 && (
                        <p className="text-[12px] text-text-muted">+{order.items.length - 3} more items</p>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 font-bold text-[15px]">
                        <IndianRupee className="w-3.5 h-3.5" />
                        {order.total}
                        {order.paymentMethod && (
                          <span className="text-[12px] text-text-muted font-normal ml-1 capitalize">· {order.paymentMethod}</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {isActive && (
                          <button
                            onClick={() => onTrackOrder(order.id)}
                            className="flex items-center gap-1.5 px-3 py-2 bg-primary/20 border border-primary/30 rounded-[12px] text-primary text-[13px] font-bold active:scale-95 transition-transform"
                          >
                            <Clock className="w-3.5 h-3.5" /> Track
                          </button>
                        )}
                        {order.status === 'delivered' && order.items?.length > 0 && (
                          <button
                            onClick={() => handleReorder(order)}
                            className="flex items-center gap-1.5 px-3 py-2 bg-surface-light border border-white/10 rounded-[12px] text-cream text-[13px] font-bold active:scale-95 transition-transform"
                          >
                            <RotateCcw className="w-3.5 h-3.5" /> Reorder
                          </button>
                        )}
                      </div>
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
