import type { ReactNode } from 'react';
import { Banknote, Clock3, Hash, MapPin, NotebookPen, Phone, User } from 'lucide-react';
import type { Order } from '../../types';
import { formatDateTime, formatPrice } from '../../lib/format';
import { ProductImage } from '../product/ProductImage';
import { DemoBadge } from '../ui/DemoBadge';

export const statusLabel: Record<Order['status'], string> = {
  demo: 'Demo — yuborilmagan',
  received: 'Qabul qilindi',
  preparing: 'Tayyorlanmoqda',
  ready: 'Yetkazilmoqda',
  completed: 'Yetkazildi',
  cancelled: 'Bekor qilindi',
};

function Row({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="text-red">{icon}</span>
      <span className="flex-1 text-sm text-muted">{label}</span>
      <span className="text-right text-sm font-semibold">{value}</span>
    </div>
  );
}

export function OrderSummaryCard({ order }: { order: Order }) {
  return (
    <div className="rounded-[24px] border border-white/[0.06] bg-card p-4 card-edge">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted">Buyurtma raqami</p>
          <p className="mt-1 font-display text-lg font-bold tracking-wide">{order.id}</p>
        </div>
        {order.isDemo && <DemoBadge />}
      </div>
      <div className="mt-3 divide-y divide-white/[0.06]">
        <Row icon={<Hash className="h-4 w-4" />} label="Holat" value={statusLabel[order.status]} />
        <Row icon={<Clock3 className="h-4 w-4" />} label="Yetkazish vaqti" value={order.pickupLabel} />
        {(order.location || order.address) && (
          <Row icon={<MapPin className="h-4 w-4" />} label="Manzil" value={order.address || 'Xaritada belgilangan'} />
        )}
        <Row icon={<Banknote className="h-4 w-4" />} label="To'lov" value="Naqd pul (yetkazilganda)" />
        <Row icon={<User className="h-4 w-4" />} label="Mijoz" value={order.customer.fullName} />
        <Row icon={<Phone className="h-4 w-4" />} label="Telefon" value={order.customer.phone} />
      </div>
      <ul className="mt-3 space-y-2.5 border-t border-white/[0.06] pt-4">
        {order.items.map((i) => (
          <li key={`${i.productId}:${i.variantId ?? ""}`} className="flex items-center gap-3">
            <ProductImage src={i.image} alt={i.name} width={120} className="h-10 w-10 shrink-0 rounded-xl" />
            <span className="min-w-0 flex-1 truncate text-sm">
              <span className="font-bold text-red">{i.quantity}×</span> {i.name}
              {i.variantLabel && <span className="text-muted"> · {i.variantLabel}</span>}
            </span>
            <span className="text-sm font-semibold">{formatPrice(i.price * i.quantity)}</span>
          </li>
        ))}
      </ul>
      {order.notes && (
        <p className="mt-4 flex gap-2 rounded-2xl bg-surface p-3 text-xs text-white/75">
          <NotebookPen className="h-4 w-4 shrink-0 text-muted" /> {order.notes}
        </p>
      )}
      <div className="mt-4 flex items-baseline justify-between border-t border-white/[0.06] pt-4">
        <span className="text-sm font-bold">Jami</span>
        <span className="font-display text-xl font-bold">{formatPrice(order.total)}</span>
      </div>
      <p className="mt-2 text-right text-[11px] text-muted">Yaratilgan: {formatDateTime(order.createdAt)}</p>
    </div>
  );
}
