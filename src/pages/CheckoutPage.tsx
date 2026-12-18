import type { ReactNode } from 'react';
import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Banknote, Check, Clock3, Loader2, MapPin, MapPinned, Pencil, NotebookPen, Phone, ShieldCheck, User } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { TextArea, TextField } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { DemoNotice } from '../components/ui/DemoBadge';
import { ProductImage } from '../components/product/ProductImage';
import { OrderTotals } from './CartPage';
import { useCartDetails, useCartStore } from '../store/cartStore';
import { useProfileStore } from '../store/profileStore';
import { useOrderStore } from '../store/orderStore';
import { formatPrice, formatUzPhone, isValidUzPhone } from '../lib/format';
import { buildPickupSlots, pickupLabelFor } from '../lib/pickup';
import { haptic } from '../lib/telegram';
import { useTelegramMainButton } from '../hooks/useTelegramButtons';
import { CASH_NOTICE, DEMO_ORDER_NOTICE, restaurant } from '../config/restaurant';
import { orderService } from '../services';
import type { GeoPoint } from '../types';

const MapPicker = lazy(() => import('../components/checkout/MapPicker'));

interface Errors {
  fullName?: string;
  phone?: string;
  pickup?: string;
  location?: string;
}

function Section({ step, title, children }: { step: number; title: string; children: ReactNode }) {
  return (
    <section className="rounded-[24px] border border-white/[0.06] bg-card p-4 card-edge">
      <div className="mb-4 flex items-center gap-2.5">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-red text-[11px] font-extrabold">{step}</span>
        <h2 className="font-display text-[15px] font-bold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, count, subtotal, total } = useCartDetails();
  const cartNote = useCartStore((s) => s.note);
  const clearCart = useCartStore((s) => s.clear);
  const profile = useProfileStore();
  const placeOrder = useOrderStore((s) => s.placeOrder);
  const submitting = useOrderStore((s) => s.submitting);

  const { slots, isOpen } = useMemo(() => buildPickupSlots(), []);
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone || '+998');
  const [pickup, setPickup] = useState(slots[0]?.value ?? '');
  const [notes, setNotes] = useState(cartNote);
  const [location, setLocation] = useState<GeoPoint | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [address, setAddress] = useState(profile.address ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const placed = useRef(false);

  const validate = () => {
    const e: Errors = {};
    if (fullName.trim().length < 2) e.fullName = 'Ism va familiyangizni kiriting';
    if (!isValidUzPhone(phone)) e.phone = "Telefon raqamini to'liq kiriting: +998 XX XXX XX XX";
    if (!location) e.location = 'Yetkazib berish manzilini xaritada belgilang';
    if (!pickup) e.pickup = 'Yetkazib berish vaqtini tanlang';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (submitting) return;
    if (!validate()) {
      haptic.error();
      requestAnimationFrame(() =>
        document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
      );
      return;
    }
    const slot = slots.find((s) => s.value === pickup)!;
    setSubmitError(null);
    try {
      const order = await placeOrder({
        customer: { fullName: fullName.trim(), phone },
        items: items.map(({ productId, variantId, variantLabel, name, price, quantity, image }) => ({ productId, variantId, variantLabel, name, price, quantity, image })),
        pickupTime: slot.value,
        pickupLabel: pickupLabelFor(slot),
        notes: notes.trim(),
        location,
        address: address.trim(),
        paymentMethod: 'cash',
      });
      profile.setProfile({ fullName: fullName.trim(), phone, address: address.trim() });
      placed.current = true;
      clearCart();
      haptic.success();
      navigate(`/order/${order.id}`, { replace: true, state: { fresh: true } });
    } catch (e) {
      haptic.error();
      setSubmitError(e instanceof Error ? e.message : 'Buyurtmani saqlab bo\'lmadi');
    }
  };

  const native = useTelegramMainButton({
    text: `${orderService.isDemo ? 'Buyurtmani tasdiqlash (demo)' : 'Buyurtmani yuborish'} · ${formatPrice(total)}`,
    visible: count > 0 && !mapOpen,
    loading: submitting,
    onClick: submit,
  });

  if (count === 0 && !submitting && !placed.current) return <Navigate to="/cart" replace />;

  return (
    <div>
      <PageHeader title="Rasmiylashtirish" subtitle="Yetkazib berish · naqd to'lov" back />

      <div className="space-y-4 px-5">
        {orderService.isDemo && <DemoNotice>{DEMO_ORDER_NOTICE}</DemoNotice>}

        <Section step={1} title="Ma'lumotlaringiz">
          <div className="space-y-4">
            <TextField
              id="fullName"
              label="To'liq ism"
              placeholder="Ism Familiya"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              icon={<User className="h-4.5 w-4.5" />}
            />
            <TextField
              id="phone"
              label="Telefon raqami"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+998 90 123 45 67"
              value={phone}
              onChange={(e) => setPhone(formatUzPhone(e.target.value))}
              error={errors.phone}
              icon={<Phone className="h-4.5 w-4.5" />}
            />
          </div>
        </Section>

        <Section step={2} title="Yetkazib berish vaqti">
          {!isOpen && (
            <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-warn">
              <Clock3 className="h-4 w-4" /> Bugun ish vaqti tugagan ({restaurant.hours.label}). Ertangi vaqtni tanlang.
            </p>
          )}
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="radiogroup" aria-label="Yetkazib berish vaqti">
            {slots.map((s) => {
              const active = s.value === pickup;
              return (
                <button
                  key={s.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    haptic.select();
                    setPickup(s.value);
                    setErrors((e) => ({ ...e, pickup: undefined }));
                  }}
                  className={`relative shrink-0 rounded-2xl border px-4 py-3 text-left transition ${active ? 'border-red bg-red/12' : 'border-white/8 bg-surface hover:border-white/15'}`}
                >
                  <p className={`text-sm font-bold ${active ? 'text-white' : 'text-white/85'}`}>{s.label}</p>
                  <p className="text-[11px] text-muted">{s.hint}</p>
                  {active && (
                    <motion.span layoutId="slot-check" className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-red">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </motion.span>
                  )}
                </button>
              );
            })}
          </div>
          {errors.pickup && <p className="mt-2 text-xs font-medium text-red">{errors.pickup}</p>}
        </Section>

        <Section step={3} title="Yetkazib berish manzili">
          {location ? (
            <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3.5">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red/15 text-red">
                <MapPinned className="h-5.5 w-5.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">Manzil xaritada belgilandi</p>
                <p className="truncate text-xs text-muted">
                  {location.lat.toFixed(5)}, {location.lng.toFixed(5)}
                </p>
              </div>
              <button type="button" onClick={() => setMapOpen(true)} aria-label="Joylashuvni o'zgartirish" className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.06]">
                <Pencil className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                haptic.tap();
                setMapOpen(true);
              }}
              aria-invalid={errors.location ? 'true' : undefined}
              className={`flex w-full items-center gap-3 rounded-2xl border border-dashed p-3.5 text-left transition hover:border-red/60 ${errors.location ? 'border-red' : 'border-white/15'}`}
            >
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-red">
                <MapPin className="h-5.5 w-5.5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-bold">Xaritada belgilash</p>
                <p className="text-xs text-muted">Kuryer aynan shu nuqtaga olib keladi</p>
              </div>
            </button>
          )}
          {errors.location && <p className="mt-2 text-xs font-medium text-red">{errors.location}</p>}
          <div className="mt-3">
            <TextField
              id="address"
              label="Manzil tafsilotlari (ixtiyoriy)"
              placeholder="Uy, podyezd, qavat, xonadon, mo'ljal"
              value={address}
              maxLength={160}
              onChange={(e) => setAddress(e.target.value)}
              icon={<MapPinned className="h-4.5 w-4.5" />}
            />
          </div>
        </Section>

        <Section step={4} title="To'lov usuli">
          <div className="flex items-center gap-3.5 rounded-2xl border border-red bg-red/10 p-3.5" role="radio" aria-checked="true">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-red/20 text-red">
              <Banknote className="h-5.5 w-5.5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold">Naqd pul</p>
              <p className="text-xs text-muted">Yagona mavjud to'lov usuli</p>
            </div>
            <span className="grid h-6 w-6 place-items-center rounded-full bg-red">
              <Check className="h-3.5 w-3.5" strokeWidth={3} />
            </span>
          </div>
          <p className="mt-3 flex gap-2 text-xs leading-relaxed text-white/70">
            <ShieldCheck className="h-4 w-4 shrink-0 text-success" />
            {CASH_NOTICE}
          </p>
        </Section>

        <Section step={5} title="Izoh (ixtiyoriy)">
          <TextArea
            id="notes"
            label="Buyurtma uchun izoh"
            placeholder="Masalan: achchiq sousni ko'proq..."
            value={notes}
            maxLength={300}
            onChange={(e) => setNotes(e.target.value)}
            icon={<NotebookPen className="h-4.5 w-4.5" />}
          />
        </Section>

        <section className="rounded-[24px] border border-white/[0.06] bg-card p-4 card-edge">
          <h2 className="mb-3 font-display text-[15px] font-bold">Buyurtma tarkibi</h2>
          <ul className="mb-4 space-y-2.5">
            {items.map((i) => (
              <li key={i.key} className="flex items-center gap-3">
                <ProductImage src={i.image} alt={i.name} width={120} className="h-11 w-11 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    {i.name}
                    {i.variantLabel && <span className="text-muted"> · {i.variantLabel}</span>}
                  </p>
                  <p className="text-xs text-muted">
                    {i.quantity} × {formatPrice(i.price)}
                  </p>
                </div>
                <span className="text-sm font-bold">{formatPrice(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <OrderTotals subtotal={subtotal} total={total} />
        </section>

        {submitError && <p className="text-center text-sm font-semibold text-red">{submitError}</p>}

        {!native && (
          <Button block size="lg" loading={submitting} onClick={submit} icon={<Check className="h-5 w-5" />}>
            {orderService.isDemo ? 'Buyurtmani tasdiqlash (demo)' : 'Buyurtmani yuborish'}
          </Button>
        )}
        <p className="pb-2 text-center text-[11px] text-muted">
          {orderService.isDemo
            ? 'Tasdiqlash tugmasi demo buyurtma yaratadi va uni faqat shu qurilmada saqlaydi.'
            : "Buyurtma Telegram orqali to'g'ridan-to'g'ri 701 TRUCK'ga yuboriladi."}
        </p>
      </div>
      {mapOpen && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[60] grid place-items-center bg-bg">
              <Loader2 className="h-7 w-7 animate-spin text-red" />
            </div>
          }
        >
          <MapPicker
            initial={location}
            onClose={() => setMapOpen(false)}
            onConfirm={(p) => {
              setLocation(p);
              setErrors((e) => ({ ...e, location: undefined }));
              setMapOpen(false);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}
