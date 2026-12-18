import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ReceiptText, RotateCcw, Trash2 } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';
import { DemoBadge, DemoNotice } from '../components/ui/DemoBadge';
import { OrderSummaryCard, statusLabel } from '../components/order/OrderSummaryCard';
import { ProductImage } from '../components/product/ProductImage';
import { useOrderStore } from '../store/orderStore';
import { useCartStore } from '../store/cartStore';
import { useUiStore } from '../store/uiStore';
import { getProduct } from '../data/products';
import { formatDateTime, formatPrice } from '../lib/format';
import { confirmAction, haptic } from '../lib/telegram';
import type { Order } from '../types';

const statusTone: Record<Order['status'], string> = {
  demo: '',
  received: 'border-white/15 bg-white/[0.06] text-white/80',
  preparing: 'border-warn/30 bg-warn/10 text-warn',
  ready: 'border-success/40 bg-success/15 text-success',
  completed: 'border-white/10 bg-white/[0.04] text-muted',
  cancelled: 'border-red/30 bg-red/10 text-red',
};

function OrderItem({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const add = useCartStore((s) => s.add);
  const showToast = useUiStore((s) => s.showToast);
  const navigate = useNavigate();
  const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);

  const reorder = () => {
    let added = 0;
    for (const i of order.items) {
      if (getProduct(i.productId)?.available) {
        add(i.productId, i.quantity, i.variantId);
        added++;
      }
    }
    haptic.success();
    showToast(added ? 'Mahsulotlar savatga qo\'shildi' : 'Mahsulotlar endi mavjud emas');
    if (added) navigate('/cart');
  };

  return (
    <motion.li layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-[24px] border border-white/[0.06] bg-card card-edge">
      <button type="button" onClick={() => setOpen((v) => !v)} className="w-full p-4 text-left" aria-expanded={open}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-display text-[15px] font-bold tracking-wide">{order.id}</p>
            <p className="mt-0.5 text-xs text-muted">{formatDateTime(order.createdAt)}</p>
          </div>
          {order.isDemo ? (
            <DemoBadge />
          ) : (
            <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] ${statusTone[order.status]}`}>
              {statusLabel[order.status]}
            </span>
          )}
        </div>
        <div className="mt-3.5 flex items-center gap-2">
          <div className="flex -space-x-2.5">
            {order.items.slice(0, 4).map((i) => (
              <ProductImage key={`${i.productId}:${i.variantId ?? ''}`} src={i.image} alt={i.name} width={100} className="h-9 w-9 rounded-full ring-2 ring-card" />
            ))}
          </div>
          <p className="min-w-0 flex-1 truncate pl-1 text-xs text-white/70">{order.items.map((i) => `${i.quantity}× ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ''}`).join(', ')}</p>
        </div>
        <div className="mt-3.5 grid grid-cols-3 gap-2 text-[11px]">
          <div>
            <p className="text-muted">Jami</p>
            <p className="mt-0.5 text-sm font-bold">{formatPrice(order.total)}</p>
          </div>
          <div>
            <p className="text-muted">Olib ketish</p>
            <p className="mt-0.5 truncate text-sm font-bold">{order.pickupLabel.replace(/\s*\(.*\)/, '')}</p>
          </div>
          <div>
            <p className="text-muted">To'lov</p>
            <p className="mt-0.5 text-sm font-bold">Naqd</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-center gap-1 text-xs font-semibold text-muted">
          {open ? 'Yopish' : `Batafsil · ${itemCount} ta mahsulot`}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }}>
            <div className="space-y-3 px-3 pb-3">
              <OrderSummaryCard order={order} />
              <Button variant="secondary" block onClick={reorder} icon={<RotateCcw className="h-4 w-4" />}>
                Qayta buyurtma berish
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export default function OrdersPage() {
  const navigate = useNavigate();
  const { orders, loaded, load, clearHistory } = useOrderStore();

  useEffect(() => {
    void load();
    // Keep statuses fresh while the page is open (e.g. "Tayyor").
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') void load();
    }, 20000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <div>
      <PageHeader
        title="Buyurtmalar"
        subtitle={orders.length ? `${orders.length} ta buyurtma` : 'Buyurtmalar tarixi'}
        right={
          orders.length > 0 ? (
            <button
              type="button"
              aria-label="Tarixni tozalash"
              onClick={async () => {
                if (await confirmAction("Buyurtmalar tarixini shu qurilmadan o'chirasizmi?")) {
                  haptic.impact('heavy');
                  void clearHistory();
                }
              }}
              className="grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-white/5 hover:text-red"
            >
              <Trash2 className="h-4.5 w-4.5" />
            </button>
          ) : undefined
        }
      />
      {loaded && orders.length === 0 ? (
        <EmptyState
          icon={<ReceiptText className="h-10 w-10" />}
          title="Hali buyurtmalar yo'q"
          text="Birinchi buyurtmangizni bering — u shu yerda saqlanadi."
          action={
            <Button block size="lg" onClick={() => navigate('/menu')}>
              Menyuni ko'rish
            </Button>
          }
        />
      ) : (
        <div className="space-y-4 px-5">
          {orders.some((o) => o.isDemo) && (
            <DemoNotice>"Demo" belgili buyurtmalar brauzer rejimida yaratilgan va restoranga yuborilmagan.</DemoNotice>
          )}
          <ul className="space-y-3">
            {orders.map((o) => (
              <OrderItem key={o.id} order={o} />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
