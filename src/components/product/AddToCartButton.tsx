import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { lineKey, useCartStore, useLineQuantity, useProductQuantity } from '../../store/cartStore';
import { useUiStore } from '../../store/uiStore';
import { haptic } from '../../lib/telegram';
import { QuantityStepper } from '../ui/QuantityStepper';
import type { Product } from '../../types';

const plusClass = 'relative grid h-9 w-9 place-items-center rounded-full bg-red text-white shadow-glow transition hover:brightness-110';

/**
 * Compact "+" button that becomes a quantity stepper once the product is in the cart.
 * Products with sizes (Katta / Kichkina) open the product page so the customer can choose one.
 */
export function AddToCartButton({ product }: { product: Product }) {
  const navigate = useNavigate();
  const qty = useLineQuantity(product.id);
  const totalQty = useProductQuantity(product.id);
  const add = useCartStore((s) => s.add);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const showToast = useUiStore((s) => s.showToast);

  if (!product.available) {
    return <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs font-semibold text-muted">Mavjud emas</span>;
  }

  if (product.variants?.length) {
    return (
      <motion.button
        type="button"
        whileTap={{ scale: 0.88 }}
        aria-label={`${product.name} — hajmni tanlash`}
        onClick={() => {
          haptic.tap();
          navigate(`/product/${product.id}`);
        }}
        className={plusClass}
      >
        <Plus className="h-5 w-5" strokeWidth={2.6} />
        {totalQty > 0 && (
          <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-white px-1 text-[10px] font-extrabold text-red">
            {totalQty}
          </span>
        )}
      </motion.button>
    );
  }

  if (qty > 0) {
    return <QuantityStepper value={qty} min={0} onChange={(v) => setQuantity(lineKey(product.id), v)} />;
  }

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.88 }}
      aria-label={`${product.name} — savatga qo'shish`}
      onClick={() => {
        add(product.id);
        haptic.impact('light');
        showToast(`${product.name} savatga qo'shildi`);
      }}
      className={plusClass}
    >
      <Plus className="h-5 w-5" strokeWidth={2.6} />
    </motion.button>
  );
}
