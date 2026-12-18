import { useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ReceiptText, SearchX } from 'lucide-react';
import { useOrderStore } from '../store/orderStore';
import { SuccessBurst } from '../components/ui/SuccessBurst';
import { OrderSummaryCard } from '../components/order/OrderSummaryCard';
import { DemoNotice } from '../components/ui/DemoBadge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { CASH_NOTICE, DEMO_ORDER_NOTICE } from '../config/restaurant';
import { useTelegramMainButton } from '../hooks/useTelegramButtons';

export default function OrderSuccessPage() {
  const { id = '' } = useParams();
  const { state } = useLocation() as { state: { fresh?: boolean } | null };
  const navigate = useNavigate();
  const orders = useOrderStore((s) => s.orders);
  const loaded = useOrderStore((s) => s.loaded);
  const load = useOrderStore((s) => s.load);
  const order = orders.find((o) => o.id === id);
  const fresh = !!state?.fresh;

  useEffect(() => {
    if (!loaded) void load();
  }, [loaded, load]);

  const native = useTelegramMainButton({ text: 'Bosh sahifaga qaytish', visible: !!order, onClick: () => navigate('/') });

  if (!order) {
    if (!loaded) return null;
    return (
      <EmptyState
        icon={<SearchX className="h-10 w-10" />}
        title="Buyurtma topilmadi"
        text="Bu buyurtma ushbu qurilmada saqlanmagan."
        action={<Button block onClick={() => navigate('/orders')}>Buyurtmalar tarixi</Button>}
      />
    );
  }

  return (
    <div className="px-5 pt-safe">
      <div className="pt-6 text-center">
        {fresh ? <SuccessBurst /> : null}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: fresh ? 0.55 : 0, duration: 0.5 }}>
          <h1 className="mt-4 font-display text-[26px] font-extrabold leading-tight">
            {!fresh ? 'Buyurtma tafsilotlari' : order.isDemo ? 'Demo buyurtma yaratildi!' : 'Buyurtma yuborildi!'}
          </h1>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-muted">
            {order.isDemo
              ? "Buyurtma ma'lumotlari faqat shu qurilmada saqlandi. Restoran bu buyurtmani olmagan."
              : `Buyurtmangiz 701 TRUCK'ga yuborildi. Belgilangan vaqtda kuryer yetkazib beradi.`}
          </p>
        </motion.div>
      </div>

      <motion.div className="mt-7 space-y-4" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: fresh ? 0.75 : 0.05, duration: 0.5 }}>
        {order.isDemo && (
          <DemoNotice>
            <strong className="font-bold">Diqqat:</strong> {DEMO_ORDER_NOTICE} Haqiqiy buyurtma uchun ilovani Telegram bot orqali oching.
          </DemoNotice>
        )}
        <OrderSummaryCard order={order} />
        <p className="text-center text-xs leading-relaxed text-muted">{CASH_NOTICE}</p>
        <div className="grid grid-cols-2 gap-3 pb-2">
          <Button variant="secondary" block className={native ? 'col-span-2' : ''} onClick={() => navigate('/orders')} icon={<ReceiptText className="h-4.5 w-4.5" />}>
            Buyurtmalar tarixi
          </Button>
          {!native && (
            <Button block onClick={() => navigate('/')} icon={<Home className="h-4.5 w-4.5" />}>
              Bosh sahifa
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
