import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { useCartCount } from '../../store/cartStore';

export function CartIconButton() {
  const count = useCartCount();
  return (
    <Link to="/cart" aria-label={`Savat, ${count} ta mahsulot`} className="relative grid h-11 w-11 place-items-center rounded-2xl border border-white/8 bg-card text-white transition hover:bg-[#20222b]">
      <ShoppingBag className="h-5 w-5" />
      <AnimatePresence>
        {count > 0 && (
          <motion.span
            key={count}
            initial={{ scale: 0.3, y: 4 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0 }}
            transition={{ type: 'spring', stiffness: 600, damping: 16 }}
            className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red px-1 text-[11px] font-extrabold text-white shadow-glow ring-2 ring-bg"
          >
            {count}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}
