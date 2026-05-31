import { X, LogOut, ChevronRight, User, Package, Shield, HeadphonesIcon, BellRing, Wallet, Gift, Star, Share2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from '../lib/firebase';
import { useEffect, useState } from 'react';
import { requestNotificationPermission } from '../lib/notifications';
import { getWallet, getUserNotifications } from '../lib/firestore-repo-extended';
import { CouponsModal } from '../components/CouponsModal';
import { PrivacyModal } from '../components/PrivacyModal';
import { HelpModal } from '../components/HelpModal';

export function ProfileView({
  userProfile,
  onLogout,
  onOpenAdmin,
  onEditProfile,
  onOpenOrders,
}: {
  userProfile: { name: string; address: string; isAutoDetected: boolean; isAdmin?: boolean };
  onLogout: () => void;
  onOpenAdmin: () => void;
  onEditProfile?: () => void;
  onOpenOrders?: () => void;
}) {
  const [userInfo, setUserInfo] = useState({ name: userProfile.name, identifier: '' });
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [rewardPoints, setRewardPoints] = useState(0);
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [referralCode, setReferralCode] = useState('');
  const [modal, setModal] = useState<'coupons' | 'privacy' | 'help' | null>(null);

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'granted') {
      setNotificationsEnabled(true);
    }
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        const identifier = user.phoneNumber || user.email || `ID: ${user.uid.slice(0, 8)}`;
        setUserInfo({ name: userProfile.name, identifier });
        try { const wallet = await getWallet(user.uid); setWalletBalance(wallet.balance); } catch {}
        try { const notifs = await getUserNotifications(user.uid); setUnreadNotifs(notifs.filter(n => !n.read).length); } catch {}
        import('../lib/firestore-repo-extended').then(({ getUserDocument }) => {
          getUserDocument(user.uid).then(doc => {
            if (doc) { setRewardPoints(doc.rewardPoints || 0); setReferralCode(doc.referralCode || ''); }
          });
        });
      }
    });
    return () => unsubscribe();
  }, [userProfile.name]);

  const handleEnableNotifications = async () => {
    if (notificationsEnabled) return alert('Push notifications are already enabled.');
    await requestNotificationPermission();
    if ('Notification' in window && Notification.permission === 'granted') setNotificationsEnabled(true);
    else alert('Please allow notification permissions in your browser settings.');
  };

  const handleShare = () => {
    const text = `Join QuickPind and get ₹25 off your first order! Use my referral code: ${referralCode} — https://quickpind.app`;
    if (navigator.share) navigator.share({ title: 'QuickPind Referral', text });
    else { navigator.clipboard.writeText(text); alert('Referral link copied!'); }
  };

  const menuItems = [
    { icon: Package,         title: 'Your Orders',           desc: 'View past orders & receipts',       action: onOpenOrders },
    { icon: BellRing,        title: notificationsEnabled ? 'Notifications On' : 'Enable Notifications', desc: notificationsEnabled ? 'Push notifications active' : 'Get order updates instantly', action: handleEnableNotifications },
    { icon: Gift,            title: 'Coupons & Offers',      desc: 'View available discounts',           action: () => setModal('coupons') },
    { icon: Shield,          title: 'Privacy & Security',    desc: 'Manage your data',                   action: () => setModal('privacy') },
    { icon: HeadphonesIcon,  title: 'Help & Support',        desc: 'Chat with QuickPind support',        action: () => setModal('help') },
  ];

  return (
    <>
      <div className="h-full bg-bg-dark text-cream flex flex-col relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 blur-[100px] rounded-full pointer-events-none" />

        <header className="px-5 pt-8 pb-4 relative z-10 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight">Profile</h1>
          {unreadNotifs > 0 && (
            <div className="relative">
              <BellRing className="w-6 h-6 text-primary" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full text-[9px] font-bold text-white flex items-center justify-center">{unreadNotifs}</span>
            </div>
          )}
        </header>

        <div className="flex-1 overflow-y-auto px-5 pb-32 hide-scrollbar relative z-10 space-y-4">
          {/* Profile Card */}
          <div className="bg-surface glass-surface border border-white/10 rounded-[28px] p-5 shadow-xl flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/30">
              <User className="w-8 h-8 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold tracking-tight mb-0.5 truncate">{userInfo.name}</h2>
              <p className="text-[13px] text-text-muted font-medium truncate">{userInfo.identifier}</p>
            </div>
            <button onClick={onEditProfile} className="flex items-center gap-2 px-4 py-2 rounded-full bg-surface-light border border-white/5 text-xs font-bold active:scale-95 transition-all shrink-0">
              Edit <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Wallet & Rewards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface rounded-[20px] p-4 border border-white/5">
              <Wallet className="w-5 h-5 text-primary mb-2" />
              <p className="text-[22px] font-extrabold">
                {walletBalance === null ? <Loader2 className="w-5 h-5 animate-spin text-primary" /> : `₹${walletBalance}`}
              </p>
              <p className="text-[12px] text-text-muted">Wallet Balance</p>
            </div>
            <div className="bg-surface rounded-[20px] p-4 border border-white/5">
              <Star className="w-5 h-5 text-yellow-400 mb-2" />
              <p className="text-[22px] font-extrabold">{rewardPoints}</p>
              <p className="text-[12px] text-text-muted">Reward Points</p>
            </div>
          </div>

          {/* Referral */}
          {referralCode && (
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/20 rounded-[20px] p-4 flex items-center justify-between">
              <div>
                <p className="font-bold text-[14px]">Referral Code</p>
                <p className="text-primary font-extrabold text-lg tracking-widest">{referralCode}</p>
                <p className="text-[12px] text-text-muted">Share & earn ₹50 per referral</p>
              </div>
              <button onClick={handleShare} className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center active:scale-90 transition-transform">
                <Share2 className="w-4 h-4 text-primary" />
              </button>
            </div>
          )}

          {/* Menu Items */}
          <div className="space-y-2">
            <h3 className="text-[13px] font-bold tracking-widest text-text-muted uppercase pl-2">Account</h3>
            {menuItems.map((opt, i) => (
              <div
                key={i}
                onClick={opt.action}
                className="bg-surface rounded-[20px] p-4 border border-white/5 flex items-center gap-4 active:scale-[0.98] transition-transform cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-surface-light flex items-center justify-center shrink-0">
                  <opt.icon className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-[15px]">{opt.title}</p>
                  <p className="text-[12px] text-text-muted">{opt.desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-text-muted" />
              </div>
            ))}
          </div>

          {/* Admin */}
          {userProfile.isAdmin && (
            <div className="space-y-2">
              <h3 className="text-[13px] font-bold tracking-widest text-text-muted uppercase pl-2">Admin</h3>
              <div onClick={onOpenAdmin} className="bg-primary/10 border border-primary/20 rounded-[20px] p-4 flex items-center gap-4 active:scale-[0.98] transition-transform cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-[15px] text-primary">Admin Dashboard</p>
                  <p className="text-[12px] text-text-muted">Manage orders, products, stores</p>
                </div>
                <ChevronRight className="w-4 h-4 text-primary" />
              </div>
            </div>
          )}

          {/* Logout */}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-[20px] text-red-400 font-bold active:scale-[0.98] transition-all"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {modal === 'coupons' && <CouponsModal onClose={() => setModal(null)} />}
        {modal === 'privacy' && <PrivacyModal onClose={() => setModal(null)} />}
        {modal === 'help'    && <HelpModal    onClose={() => setModal(null)} />}
      </AnimatePresence>
    </>
  );
}
