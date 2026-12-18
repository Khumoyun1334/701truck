import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Route, Routes, useLocation, useParams } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { BottomNav } from './components/layout/BottomNav';
import { PageTransition } from './components/layout/PageTransition';
import { ScrollToTop } from './components/layout/ScrollToTop';
import { TelegramRouterBridge } from './components/layout/TelegramRouterBridge';
import { IntroOverlay } from './components/intro/IntroOverlay';
import { Toast } from './components/ui/Toast';
import { useUiStore } from './store/uiStore';
import { useOrderStore } from './store/orderStore';
import HomePage from './pages/HomePage';
import MenuPage from './pages/MenuPage';

// Secondary screens are code-split; Home and Menu ship in the main bundle for an instant first paint.
const ProductPage = lazy(() => import('./pages/ProductPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const OrderSuccessPage = lazy(() => import('./pages/OrderSuccessPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const AdminPreviewPage = lazy(() => import('./pages/AdminPreviewPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function ProductRoute() {
  const { id } = useParams();
  return <ProductPage key={id} />;
}

const HIDE_NAV = ['/checkout', '/order/'];

function AnimatedRoutes() {
  const location = useLocation();
  const hideNav = HIDE_NAV.some((p) => location.pathname.startsWith(p));
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <PageTransition key={location.pathname}>
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/menu" element={<MenuPage />} />
              <Route path="/product/:id" element={<ProductRoute />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order/:id" element={<OrderSuccessPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/admin" element={<AdminPreviewPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </PageTransition>
      </AnimatePresence>
      {!hideNav && <BottomNav />}
    </>
  );
}

export default function App() {
  const introDone = useUiStore((s) => s.introDone);
  const loadOrders = useOrderStore((s) => s.load);

  useEffect(() => {
    void loadOrders();
    // Warm up the 3D chunk while the user reads the homepage.
    const id = setTimeout(() => void import('./components/three/HeroTruckScene'), 300);
    return () => clearTimeout(id);
  }, [loadOrders]);

  return (
    <MotionConfig reducedMotion="user">
      <HashRouter>
        <ScrollToTop />
        <TelegramRouterBridge />
        <div className="grain min-h-[var(--app-height)] bg-bg">
          <AnimatedRoutes />
        </div>
        <Toast />
        {!introDone && <IntroOverlay />}
      </HashRouter>
    </MotionConfig>
  );
}
