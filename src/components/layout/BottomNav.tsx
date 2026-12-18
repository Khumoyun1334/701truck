import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Home, ReceiptText, ShoppingBag, User, UtensilsCrossed } from 'lucide-react';
import { useCartCount } from '../../store/cartStore';
import { haptic } from '../../lib/telegram';

const items = [
  { to: '/', label: 'Bosh sahifa', icon: Home },
  { to: '/menu', label: 'Menyu', icon: UtensilsCrossed },
  { to: '/cart', label: 'Savat', icon: ShoppingBag },
  { to: '/orders', label: 'Buyurtmalar', icon: ReceiptText },
  { to: '/profile', label: 'Profil', icon: User },
];

const isActivePath = (to: string, path: string) =>
  to === '/' ? path === '/' : path.startsWith(to) || (to === '/menu' && path.startsWith('/product'));

export function BottomNav() {
  const { pathname } = useLocation();
  const count = useCartCount();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[560px] px-3"
      style={{ paddingBottom: 'calc(var(--safe-bottom) + 10px)' }}
      aria-label="Asosiy navigatsiya"
    >
      <div className="flex h-[var(--nav-height)] items-stretch rounded-[26px] px-1.5 surface-glass card-edge">
        {items.map(({ to, label, icon: Icon }) => {
          const active = isActivePath(to, pathname);
          return (
            <NavLink
              key={to}
              to={to}
              onClick={() => haptic.select()}
              className="relative flex flex-1 flex-col items-center justify-center gap-1"
              aria-current={active ? 'page' : undefined}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-x-1 inset-y-2 rounded-[18px] bg-red/12"
                  transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                />
              )}
              <span className="relative">
                <motion.span className="block" animate={{ y: active ? -1 : 0, scale: active ? 1.08 : 1 }} transition={{ type: 'spring', stiffness: 500, damping: 28 }}>
                  <Icon className={`h-[22px] w-[22px] transition-colors ${active ? 'text-red' : 'text-white/55'}`} strokeWidth={active ? 2.4 : 2} />
                </motion.span>
                {to === '/cart' && (
                  <AnimatePresence>
                    {count > 0 && (
                      <motion.span
                        key={count}
                        initial={{ scale: 0.4, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.4, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 600, damping: 18 }}
                        className="absolute -right-2.5 -top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-red px-1 text-[10px] font-extrabold text-white ring-2 ring-[#15171e]"
                      >
                        {count > 99 ? '99+' : count}
                      </motion.span>
                    )}
                  </AnimatePresence>
                )}
              </span>
              <span className={`relative text-[10px] font-bold tracking-tight transition-colors ${active ? 'text-white' : 'text-white/45'}`}>{label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}
