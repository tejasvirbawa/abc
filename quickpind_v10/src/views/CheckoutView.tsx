import { ChevronLeft, Receipt, ShieldCheck, MapPin, Wallet, CreditCard, Landmark, CheckCircle2, Smartphone, Tag, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { getStoreById } from '../lib/firestore-repo';
import { validateCoupon, calculateCouponDiscount, redeemCoupon, getWallet, debitWallet, createNotification } from '../lib/firestore-repo-extended';
import { Coupon, Store } from '../types';
import QRCode from 'react-qr-code';

export function CheckoutView({ userProfile, onBack, onCheckout }: { userProfile: any, onBack: () => void, onCheckout: (orderId: string) => void }) {
  const { items, storeId, itemTotal, updateQuantity, clearCart } = useCart();
  const [store, setStore] = useState<Store | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cod' | 'wallet'>('upi');
  const [phoneNumber, setPhoneNumber] = useState(auth.currentUser?.phoneNumber?.replace('+91', '') || '');
  const [customerName, setCustomerName] = useState(userProfile?.name === 'Guest User' ? '' : (userProfile?.name || ''));
  const [customerAddress, setCustomerAddress] = useState(userProfile?.address === 'Guest Address' ? '' : (userProfile?.address || ''));
  const [errorMsg, setErrorMsg] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showUpiScreen, setShowUpiScreen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);
  const [walletBalance, setWalletBalance] = useState(0);
  const [scheduledTime, setScheduledTime] = useState('');

  const deliveryFee = itemTotal >= 299 ? 0 : 35;
  const couponDiscount = appliedCoupon ? Math.round(calculateCouponDiscount(appliedCoupon, itemTotal)) : 0;
  const grandTotal = itemTotal + deliveryFee - couponDiscount;
  const merchantUpiId = '6284064935@fam';
  const upiIntentUrl = `upi://pay?pa=${merchantUpiId}&pn=QuickPind&am=${grandTotal}&cu=INR`;

  useEffect(() => {
    if (storeId) {
      getStoreById(storeId).then(setStore);
    }
    const uid = auth.currentUser?.uid;
    if (uid) {
      getWallet(uid).then(w => setWalletBalance(w.balance));
    }
  }, [storeId]);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError('');
    try {
      const coupon = await validateCoupon(couponCode, itemTotal);
      if (coupon) {
        setAppliedCoupon(coupon);
        setCouponError('');
      } else {
        setCouponError('Invalid or expired coupon');
        setAppliedCoupon(null);
      }
    } catch {
      setCouponError('Failed to validate coupon');
    } finally {
      setCouponLoading(false);
    }
  };

  const executeOrder = async (utr?: string) => {
    setIsProcessing(true);
    const uid = auth.currentUser?.uid;
    try {
      const deliveryOtp = Math.floor(1000 + Math.random() * 9000).toString();

      // Debit wallet if wallet payment
      if (paymentMethod === 'wallet' && uid) {
        await debitWallet(uid, grandTotal, `Order payment - ${store?.name}`);
      }

      // Redeem coupon if applied
      if (appliedCoupon) {
        await redeemCoupon(appliedCoupon.id);
      }

      const orderRef = await addDoc(collection(db, 'orders'), {
        items: items.map(i => ({ id: i.id, name: i.name, price: i.price, quantity: i.quantity, image: i.image || '' })),
        storeId,
        storeName: store?.name || '',
        total: grandTotal,
        itemTotal,
        deliveryFee,
        couponCode: appliedCoupon?.code || null,
        couponDiscount,
        paymentMethod,
        utr: utr || null,
        phoneNumber,
        status: 'pending',
        userId: uid || 'anonymous',
        customerName: customerName || 'Guest User',
        customerAddress: customerAddress || 'No Address',
        deliveryOtp,
        scheduledTime: scheduledTime || null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Send notification
      if (uid) {
        await createNotification({
          userId: uid,
          title: 'Order Placed! 🎉',
          body: `Your order from ${store?.name} has been received. OTP: ${deliveryOtp}`,
          type: 'order',
          orderId: orderRef.id,
          read: false,
        });
      }

      setIsProcessing(false);
      setShowSuccess(true);
      setTimeout(() => {
        clearCart();
        onCheckout(orderRef.id);
      }, 2500);
    } catch (error) {
      console.error('Checkout failed:', error);
      setIsProcessing(false);
      setErrorMsg('Failed to place order. Please check your connection.');
    }
  };

  const handlePayClick = async () => {
    if (!customerName.trim() || customerName.trim().toLowerCase() === 'guest user') {
      setErrorMsg('Please enter your full name');
      return;
    }
    if (phoneNumber.length !== 10) {
      setErrorMsg('Please enter a valid 10-digit phone number');
      return;
    }
    if (!customerAddress.trim() || customerAddress.trim().toLowerCase() === 'guest address') {
      setErrorMsg('Please enter your delivery address');
      return;
    }
    if (paymentMethod === 'wallet' && walletBalance < grandTotal) {
      setErrorMsg(`Insufficient wallet balance. You have ₹${walletBalance}`);
      return;
    }
    setErrorMsg('');

    if (paymentMethod === 'cod' || paymentMethod === 'wallet') {
      executeOrder();
    } else {
      setShowUpiScreen(true);
    }
  };

  if (!store && !storeId) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-cream">
        <p className="mb-4">Your cart is empty.</p>
        <button onClick={onBack} className="bg-primary px-6 py-2 rounded-full font-bold">Go Back</button>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-cream">
        <p className="mb-4">Your cart is empty.</p>
        <button onClick={onBack} className="bg-primary px-6 py-2 rounded-full font-bold">Go Back</button>
      </div>
    );
  }

  return (
    <div className="h-full bg-[#0f1014] flex flex-col relative text-cream">
      {/* Success Overlay */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-[200] bg-black/90 flex flex-col items-center justify-center gap-6 px-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/40 flex items-center justify-center"
            >
              <CheckCircle2 className="w-12 h-12 text-green-400" />
            </motion.div>
            <div className="text-center">
              <h2 className="text-3xl font-black mb-2">Order Placed!</h2>
              <p className="text-text-muted">Redirecting to tracking...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* UPI Payment Screen */}
      <AnimatePresence>
        {showUpiScreen && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="absolute inset-0 z-[150] bg-[#0f1014] flex flex-col items-center justify-center gap-6 px-6"
          >
            <button onClick={() => setShowUpiScreen(false)} className="absolute top-6 right-6 p-2 bg-surface-light rounded-full">
              <ChevronLeft className="w-5 h-5 rotate-180" />
            </button>
            <h2 className="text-2xl font-black">Pay ₹{grandTotal}</h2>
            <div className="bg-white p-4 rounded-[20px]">
              <QRCode value={upiIntentUrl} size={180} />
            </div>
            <p className="text-text-muted text-sm text-center">Scan with any UPI app<br />or tap button below</p>
            <a
              href={upiIntentUrl}
              className="w-full bg-primary text-white font-bold py-4 rounded-[20px] text-center text-lg active:scale-95 transition-transform block"
            >
              Open UPI App
            </a>
            <button
              onClick={() => { setShowUpiScreen(false); executeOrder('MANUAL_UPI'); }}
              className="text-text-muted text-sm underline"
            >
              I've completed the payment
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="px-5 pt-6 pb-4 flex items-center gap-3 bg-surface/60 glass-surface border-b border-white/5 shrink-0">
        <button onClick={onBack} className="w-9 h-9 rounded-full bg-surface-light flex items-center justify-center border border-white/10 active:scale-95 transition-transform">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-xl font-bold tracking-tight">Checkout</h1>
          <p className="text-xs text-text-muted">{store?.name || ''}</p>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-44 hide-scrollbar space-y-5">
        {/* Delivery Details */}
        <div className="bg-surface rounded-[24px] p-5 border border-white/5">
          <h3 className="font-bold text-[15px] mb-4 flex items-center gap-2"><MapPin className="w-4 h-4 text-primary" /> Delivery Details</h3>
          <div className="space-y-3">
            <input
              value={customerName}
              onChange={e => setCustomerName(e.target.value)}
              placeholder="Full Name *"
              className="w-full bg-surface-light border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream placeholder-text-muted focus:border-primary/50 outline-none"
            />
            <input
              value={phoneNumber}
              onChange={e => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="Phone Number (10 digits) *"
              inputMode="numeric"
              className="w-full bg-surface-light border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream placeholder-text-muted focus:border-primary/50 outline-none"
            />
            <textarea
              value={customerAddress}
              onChange={e => setCustomerAddress(e.target.value)}
              placeholder="Delivery Address *"
              rows={2}
              className="w-full bg-surface-light border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream placeholder-text-muted focus:border-primary/50 outline-none resize-none"
            />
          </div>
        </div>

        {/* Schedule Delivery */}
        <div className="bg-surface rounded-[24px] p-5 border border-white/5">
          <h3 className="font-bold text-[15px] mb-3 flex items-center gap-2"><Receipt className="w-4 h-4 text-primary" /> Schedule (Optional)</h3>
          <input
            type="datetime-local"
            value={scheduledTime}
            onChange={e => setScheduledTime(e.target.value)}
            min={new Date().toISOString().slice(0, 16)}
            className="w-full bg-surface-light border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream focus:border-primary/50 outline-none"
          />
          {scheduledTime && (
            <p className="text-xs text-primary mt-2 font-medium">Scheduled for {new Date(scheduledTime).toLocaleString()}</p>
          )}
        </div>

        {/* Items */}
        <div className="bg-surface rounded-[24px] p-5 border border-white/5">
          <h3 className="font-bold text-[15px] mb-4 flex items-center gap-2"><Receipt className="w-4 h-4 text-primary" /> Your Items</h3>
          <div className="space-y-3">
            {items.map(item => (
              <div key={item.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3 flex-1">
                  <div className="flex items-center gap-1 bg-surface-light rounded-[10px] border border-white/5">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center text-primary font-bold">−</button>
                    <span className="text-[14px] font-bold w-5 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center text-primary font-bold">+</button>
                  </div>
                  <span className="text-[14px] font-medium flex-1">{item.name}</span>
                </div>
                <span className="text-[14px] font-bold">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Coupon */}
        <div className="bg-surface rounded-[24px] p-5 border border-white/5">
          <h3 className="font-bold text-[15px] mb-3 flex items-center gap-2"><Tag className="w-4 h-4 text-primary" /> Apply Coupon</h3>
          {appliedCoupon ? (
            <div className="flex items-center justify-between bg-green-500/10 border border-green-500/30 rounded-[14px] px-4 py-3">
              <div>
                <p className="text-green-400 font-bold">{appliedCoupon.code}</p>
                <p className="text-xs text-text-muted">Saving ₹{couponDiscount}</p>
              </div>
              <button onClick={() => setAppliedCoupon(null)} className="text-red-400 text-sm font-bold">Remove</button>
            </div>
          ) : (
            <div className="flex gap-2">
              <input
                value={couponCode}
                onChange={e => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 bg-surface-light border border-white/10 rounded-[14px] px-4 py-3 text-[14px] text-cream placeholder-text-muted focus:border-primary/50 outline-none uppercase"
              />
              <button
                onClick={handleApplyCoupon}
                disabled={couponLoading}
                className="bg-primary/20 border border-primary/40 text-primary font-bold px-4 rounded-[14px] active:scale-95 transition-transform disabled:opacity-50"
              >
                {couponLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
              </button>
            </div>
          )}
          {couponError && <p className="text-red-400 text-xs mt-2">{couponError}</p>}
        </div>

        {/* Bill */}
        <div className="bg-surface rounded-[24px] p-5 border border-white/5">
          <h3 className="font-bold text-[15px] mb-4 flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-primary" /> Bill Summary</h3>
          <div className="space-y-2 text-[14px]">
            <div className="flex justify-between"><span className="text-text-muted">Items Total</span><span>₹{itemTotal}</span></div>
            <div className="flex justify-between">
              <span className="text-text-muted">Delivery Fee</span>
              <span className={deliveryFee === 0 ? 'text-green-400 font-bold' : ''}>
                {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
              </span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-green-400"><span>Coupon Discount</span><span>-₹{couponDiscount}</span></div>
            )}
            <div className="border-t border-white/10 pt-2 flex justify-between font-extrabold text-[16px]">
              <span>Grand Total</span><span>₹{grandTotal}</span>
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="bg-surface rounded-[24px] p-5 border border-white/5">
          <h3 className="font-bold text-[15px] mb-4 flex items-center gap-2"><CreditCard className="w-4 h-4 text-primary" /> Payment Method</h3>
          <div className="space-y-3">
            {[
              { id: 'upi', label: 'UPI / Online', icon: Smartphone, sub: 'PhonePe, GPay, Paytm' },
              { id: 'cod', label: 'Cash on Delivery', icon: Landmark, sub: 'Pay when delivered' },
              { id: 'wallet', label: 'QuickPind Wallet', icon: Wallet, sub: `Balance: ₹${walletBalance}` },
            ].map(opt => (
              <button
                key={opt.id}
                onClick={() => setPaymentMethod(opt.id as any)}
                className={`w-full flex items-center gap-3 p-4 rounded-[16px] border transition-all active:scale-[0.98] ${paymentMethod === opt.id ? 'border-primary bg-primary/10' : 'border-white/5 bg-surface-light'}`}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${paymentMethod === opt.id ? 'bg-primary/20' : 'bg-white/5'}`}>
                  <opt.icon className={`w-4 h-4 ${paymentMethod === opt.id ? 'text-primary' : 'text-text-muted'}`} />
                </div>
                <div className="text-left">
                  <p className={`font-bold text-[14px] ${paymentMethod === opt.id ? 'text-primary' : 'text-cream'}`}>{opt.label}</p>
                  <p className="text-[12px] text-text-muted">{opt.sub}</p>
                </div>
                <div className={`ml-auto w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === opt.id ? 'border-primary' : 'border-white/20'}`}>
                  {paymentMethod === opt.id && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-[16px] px-4 py-3 text-red-400 text-[13px] font-medium">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="absolute bottom-0 w-full px-5 pb-8 pt-4 bg-gradient-to-t from-bg-dark via-bg-dark to-transparent z-50">
        <button
          onClick={handlePayClick}
          disabled={isProcessing}
          className="w-full bg-primary text-white rounded-[20px] p-4 flex items-center justify-between shadow-[0_10px_30px_rgba(255,107,0,0.3)] active:scale-[0.98] transition-transform disabled:opacity-60"
        >
          <div className="flex flex-col items-start">
            <span className="text-[12px] font-bold tracking-wider uppercase text-white/80">{paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod === 'wallet' ? 'Pay from Wallet' : 'Proceed to Pay'}</span>
            <span className="font-extrabold text-lg">₹{grandTotal}</span>
          </div>
          {isProcessing ? <Loader2 className="w-6 h-6 animate-spin" /> : <ChevronLeft className="w-5 h-5 rotate-180" />}
        </button>
      </div>
    </div>
  );
}
