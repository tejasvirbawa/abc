import { useState, useEffect } from 'react';
import { HomeView } from './views/HomeView';
import { StoreView } from './views/StoreView';
import { CheckoutView } from './views/CheckoutView';
import { TrackingView } from './views/TrackingView';
import { LoginView } from './views/LoginView';
import { ProfileView } from './views/ProfileView';
import { SearchView, CategoryView } from './views/SearchView';
import { AdminView } from './views/AdminView';
import { AdminProductsView } from './views/AdminProductsView';
import { CategoryProductsView } from './views/CategoryProductsView';
import { OrderHistoryView } from './views/OrderHistoryView';
import { SeedView } from './views/SeedView';
import { QuickBottomNav } from './components/QuickBottomNav';
import { CartProvider, useCart } from './context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquareDot, Loader2 } from 'lucide-react';
import { auth, db } from './lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { showLocalNotification, setupMessageListener } from './lib/notifications';
import { OnboardingView } from './views/OnboardingView';
import { createUserDocument } from './lib/firestore-repo-extended';

type ViewType = 'home' | 'store' | 'checkout' | 'tracking' | 'profile' | 'search' | 'admin' | 'adminProducts' | 'editProfile' | 'orderHistory' | 'category' | 'categoryProducts' | 'seed';

interface UserProfile {
  name: string;
  address: string;
  isAutoDetected: boolean;
  isAdmin?: boolean;
  location?: { lat: number; lng: number };
  wallet?: number;
  rewardPoints?: number;
  referralCode?: string;
}

function AppContent() {
  const [user, setUser] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [view, setView] = useState<ViewType>('home');
  const [activeStoreId, setActiveStoreId] = useState<string | null>(null);
  const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const { clearCart } = useCart();

  useEffect(() => {
    setupMessageListener();

    const unsubscribe = auth.onAuthStateChanged(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser.uid);
        try {
          const isAdmin = firebaseUser.email?.toLowerCase() === 'tejasvir.bawa@gmail.com';

          // Ensure user document exists in Firestore
          await createUserDocument(firebaseUser.uid, {
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || '',
            isAdmin,
            address: '',
            isAutoDetected: false,
          });

          // Fetch full profile
          const profileDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (profileDoc.exists()) {
            const data = profileDoc.data();
            setUserProfile({ ...data, isAdmin: isAdmin || data.isAdmin } as UserProfile);
          } else {
            setUserProfile({ name: '', address: '', isAutoDetected: false, isAdmin });
          }

          // Ensure admin flag persisted
          if (isAdmin) {
            await setDoc(doc(db, 'users', firebaseUser.uid), { isAdmin: true }, { merge: true });
          }
        } catch (e) {
          console.error('Failed to load profile', e);
          setUserProfile({ name: '', address: '', isAutoDetected: false });
        }
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleStoreSelect = (storeId: string) => {
    setActiveStoreId(storeId);
    setView('store');
  };

  const handleCategorySelect = (categoryName: string) => {
    setActiveCategory(categoryName);
    setView('categoryProducts');
  };

  const handleCheckoutComplete = (orderId: string) => {
    setActiveOrderId(orderId);
    setView('tracking');
    setTimeout(() => {
      setToastMessage('QuickPind order confirmed. Preparing your delivery!');
      showLocalNotification('Order Confirmed 🚚', 'Your QuickPind order has been received and is being prepared!');
      setTimeout(() => setToastMessage(null), 5000);
    }, 1500);
    clearCart();
  };

  const handleLogin = (uid: string) => {
    setUser(uid);
    if (uid === 'guest_user') {
      setUserProfile({ name: 'Guest User', address: 'Guest Address', isAutoDetected: false, isAdmin: false });
    }
  };

  const handleLogout = async () => {
    await auth.signOut();
    setUser(null);
    clearCart();
  };

  const saveProfile = async (profile: { name: string; address: string; isAutoDetected: boolean; location?: { lat: number; lng: number } }) => {
    const isAdminUser = auth.currentUser?.email?.toLowerCase() === 'tejasvir.bawa@gmail.com';
    const updatedProfile: UserProfile = { ...profile, isAdmin: isAdminUser || userProfile?.isAdmin };
    setUserProfile(updatedProfile);
    if (user && user !== 'dummy_local_user_id' && user !== 'guest_user') {
      try {
        await setDoc(doc(db, 'users', user), updatedProfile, { merge: true });
      } catch (e) {
        console.error('Failed to save profile', e);
      }
    }
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-black flex justify-center text-cream">
        <div className="w-full max-w-md bg-bg-dark flex items-center justify-center min-h-screen">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black flex justify-center text-cream">
      <div className="w-full max-w-md bg-bg-dark relative overflow-hidden shadow-2xl min-h-screen border-none sm:border-x sm:border-white/5">
        {!user ? (
          <LoginView onLogin={handleLogin} />
        ) : (!userProfile || !userProfile.name) ? (
          <OnboardingView onComplete={saveProfile} />
        ) : (
          <>
            <div className="absolute top-0 right-0 w-72 h-72 bg-primary/10 blur-[100px] rounded-full pointer-events-none"></div>
            <div className="absolute top-[25%] left-[-50px] w-64 h-64 bg-secondary/10 blur-[100px] rounded-full pointer-events-none"></div>

            <AnimatePresence mode="wait">
              {view === 'home' && (
                <motion.div key="home" className="h-full relative z-10" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <HomeView userProfile={userProfile} onStoreSelect={handleStoreSelect} onOpenSearch={() => { setSearchQuery(''); setView('search'); }} onCategorySelect={handleCategorySelect} onOpenProfile={() => setView('profile')} />
                </motion.div>
              )}
              {view === 'search' && (
                <motion.div key="search" className="h-full relative z-10 bg-bg-dark" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <SearchView userProfile={userProfile} onBack={() => setView('home')} onStoreSelect={handleStoreSelect} initialQuery={searchQuery} />
                </motion.div>
              )}
              {view === 'categoryProducts' && activeCategory && (
                <motion.div key="categoryProducts" className="h-full relative z-10 bg-bg-dark" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}>
                  <CategoryProductsView
                    category={activeCategory}
                    onBack={() => setView('home')}
                    onAddToCart={(product, storeId) => { setActiveStoreId(storeId); setView('store'); }}
                    userLocation={userProfile?.location}
                  />
                </motion.div>
              )}
              {view === 'category' && activeCategory && (
                <motion.div key="category" className="h-full relative z-10 bg-bg-dark" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}>
                  <CategoryView userProfile={userProfile} category={activeCategory} onBack={() => setView('home')} onStoreSelect={handleStoreSelect} />
                </motion.div>
              )}
              {view === 'profile' && (
                <motion.div key="profile" className="h-full relative z-10 bg-bg-dark" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <ProfileView userProfile={userProfile} onLogout={handleLogout} onOpenAdmin={() => setView('admin')} onEditProfile={() => setView('editProfile')} onOpenOrders={() => setView('orderHistory')} />
                </motion.div>
              )}
              {view === 'admin' && (
                <motion.div key="admin" className="h-full absolute inset-0 z-50 bg-bg-dark" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
                  <AdminView onBack={() => setView('profile')} onSeed={() => setView('seed')} />
                </motion.div>
              )}
              {view === 'adminProducts' && activeStoreId && (
                <motion.div key="adminProducts" className="h-full absolute inset-0 z-50 bg-bg-dark" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
                  <AdminProductsView storeId={activeStoreId} onBack={() => setView('admin')} />
                </motion.div>
              )}
              {view === 'seed' && (
                <motion.div key="seed" className="h-full absolute inset-0 z-50 bg-bg-dark" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
                  <SeedView onBack={() => setView('admin')} />
                </motion.div>
              )}
              {view === 'orderHistory' && (
                <motion.div key="orderHistory" className="h-full absolute inset-0 z-50 bg-bg-dark" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
                  <OrderHistoryView onBack={() => setView('profile')} onTrackOrder={(orderId) => { setActiveOrderId(orderId); setView('tracking'); }} />
                </motion.div>
              )}
              {view === 'editProfile' && (
                <motion.div key="editProfile" className="h-full absolute inset-0 z-50 bg-bg-dark" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
                  <OnboardingView onComplete={(profile) => { saveProfile(profile); setView('profile'); }} initialData={userProfile} />
                </motion.div>
              )}
              {view === 'store' && activeStoreId && (
                <motion.div key="store" className="h-full absolute inset-0 z-20 bg-bg-dark" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
                  <StoreView storeId={activeStoreId} onBack={() => setView('home')} onGoToCart={() => setView('checkout')} />
                </motion.div>
              )}
              {view === 'checkout' && (
                <motion.div key="checkout" className="h-full absolute inset-0 z-30 bg-bg-dark" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }}>
                  <CheckoutView userProfile={userProfile} onBack={() => setView(activeStoreId ? 'store' : 'home')} onCheckout={handleCheckoutComplete} />
                </motion.div>
              )}
              {view === 'tracking' && activeOrderId && (
                <motion.div key="tracking" className="h-full absolute inset-0 z-40 bg-bg-dark" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                  <TrackingView orderId={activeOrderId} onGoHome={() => setView('home')} />
                </motion.div>
              )}
            </AnimatePresence>

            {(view === 'home' || view === 'search' || view === 'profile') && (
              <QuickBottomNav currentView={view} onTabChange={(tab) => setView(tab as ViewType)} />
            )}

            <AnimatePresence>
              {toastMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -50, scale: 0.9 }}
                  animate={{ opacity: 1, y: 30, scale: 1 }}
                  exit={{ opacity: 0, y: -50, scale: 0.9 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="absolute top-0 left-4 right-4 z-[100] bg-surface-light border border-white/20 p-4 rounded-[20px] shadow-[0_20px_40px_rgba(0,0,0,0.8)] backdrop-blur-xl flex gap-3 items-start"
                >
                  <div className="w-10 h-10 rounded-[12px] bg-green-500/20 flex items-center justify-center shrink-0 border border-green-500/30">
                    <MessageSquareDot className="w-5 h-5 text-green-400" />
                  </div>
                  <div className="flex-1 mt-0.5">
                    <h4 className="text-[14px] font-bold text-cream mb-0.5 flex justify-between">Order Update <span className="text-text-muted font-normal text-xs">now</span></h4>
                    <p className="text-[13px] text-cream/90 leading-snug">{toastMessage}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}
