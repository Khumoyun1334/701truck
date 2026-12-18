import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, NotebookPen, ShoppingBag, Store, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { TextArea } from '../components/ui/Field';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { ProductImage } from '../components/product/ProductImage';
import { useCartDetails, useCartStore, MAX_QTY } from '../store/cartStore';
import { formatPrice, pluralItems } from '../lib/format';
import { confirmAction, haptic } from '../lib/telegram';
import { useTelegramMainButton } from '../hooks/useTelegramButtons';
import { CASH_NOTICE } from '../config/restaurant';

export function OrderTotals({ subtotal, total }: { subtotal: number; total: number }) {
  return (
    <div className="space-y-2.5 text-sm">
      <div className="flex justify-between text-muted">
        <span>Mahsulotlar</span>
        <span className="font-semibold text-white">{formatPrice(subtotal)}</span>
      </div>
      <div className="flex justify-between text-muted">
        <span>Olib ketish (pickup)</span>
        <span className="font-semibold text-success">Bepul</span>
      </div>
      <div className="h-px bg-white/8" />
      <div className="flex items-baseline justify-between">
        <span className="font-bold">Jami</span>
        <span className="font-display text-xl font-bold">{formatPrice(total)}</span>
      </div>
    </div>
  );
}

export default function CartPage() {
  const navigate = useNavigate();
  const { items, count, subtotal, total } = useCartDetails();
  const note = useCartStore((s) => s.note);
  const setNote = useCartStore((s) => s.setNote);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const remove = useCartStore((s) => s.remove);
  const clear = useCartStore((s) => s.clear);

  const goCheckout = () => {
    haptic.impact('medium');
    navigate('/checkout');
  };
  const native = useTelegramMainButton({ text: `Rasmiylashtirish · ${formatPrice(total)}`, visible: count > 0, onClick: goCheckout });

  if (count === 0) {
    return (
      <div>
        <PageHeader title="Savat" />
        <EmptyState
          icon={<ShoppingBag className="h-10 w-10" />}
          title="Savatingiz bo'sh"
          text="Menyudan sevimli taomlaringizni tanlang — ular shu yerda paydo bo'ladi."
          action={
            <Button block size="lg" onClick={() => navigate('/menu')} icon={<ArrowRight className="h-5 w-5" />}>
              Menyuni ko'rish
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Savat"
        subtitle={pluralItems(count)}
        right={
          <button
            type="button"
            onClick={async () => {
              if (await confirmAction("Savatdagi barcha mahsulotlarni o'chirasizmi?")) {
                haptic.impact('heavy');
                clear();
              }
            }}
            className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold text-muted transition hover:bg-white/5 hover:text-red"
          >
            <Trash2 className="h-4 w-4" /> Tozalash
          </button>
        }
      />

      <div className="space-y-3 px-5">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.key}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -60, height: 0, marginTop: 0 }}
              transition={{ duration: 0.28 }}
              className="flex gap-3.5 overflow-hidden rounded-[22px] border border-white/[0.06] bg-card p-3 card-edge"
            >
              <button type="button" onClick={() => navigate(`/product/${item.productId}`)} className="shrink-0" aria-label={item.name}>
                <ProductImage src={item.image} alt={item.name} width={240} className="h-[84px] w-[84px] rounded-2xl" />
              </button>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="line-clamp-2 text-[15px] font-bold leading-snug">{item.name}</h3>
                  <button
                    type="button"
                    aria-label={`${item.name} — o'chirish`}
                    onClick={() => {
                      haptic.impact('light');
                      remove(item.key);
                    }}
                    className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/40 transition hover:bg-red/10 hover:text-red"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <p className="text-xs text-muted">
                  {item.variantLabel && <span className="mr-1.5 rounded-md bg-white/8 px-1.5 py-0.5 font-semibold text-white/80">{item.variantLabel}</span>}
                  {formatPrice(item.price)} / dona
                </p>
                <div className="mt-auto flex items-center justify-between pt-2">
                  <span className="whitespace-nowrap font-display text-[15px] font-bold">{formatPrice(item.lineTotal)}</span>
                  <QuantityStepper value={item.quantity} min={0} max={MAX_QTY} onChange={(v) => setQuantity(item.key, v)} />
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        <div className="pt-3">
          <TextArea
            id="cart-note"
            label="Buyurtma uchun izoh"
            placeholder="Masalan: piyozsiz, sousni alohida..."
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
            icon={<NotebookPen className="h-4.5 w-4.5" />}
            hint={`${note.length}/300`}
          />
        </div>

        <div className="rounded-[22px] border border-white/[0.06] bg-card p-4 card-edge">
          <OrderTotals subtotal={subtotal} total={total} />
          <div className="mt-4 flex gap-2.5 rounded-2xl bg-surface p-3 text-xs leading-relaxed text-muted">
            <Store className="h-4 w-4 shrink-0 text-red" />
            <span>Faqat olib ketish. {CASH_NOTICE}</span>
          </div>
        </div>

        {!native && (
          <div className="pt-1">
            <Button block size="lg" onClick={goCheckout} icon={<ArrowRight className="h-5 w-5" />}>
              Rasmiylashtirish · {formatPrice(total)}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
