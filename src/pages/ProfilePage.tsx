import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, ChevronRight, Clock3, Copy, Database, MapPin, Phone, ReceiptText, Send, User } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { TextField } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { DemoBadge } from '../components/ui/DemoBadge';
import { Logo } from '../components/brand/Logo';
import { useProfileStore } from '../store/profileStore';
import { useOrderStore } from '../store/orderStore';
import { useUiStore } from '../store/uiStore';
import { formatDateTime, formatPrice, formatUzPhone, isValidUzPhone } from '../lib/format';
import { getTelegramUser, haptic, isTelegram } from '../lib/telegram';
import { restaurant } from '../config/restaurant';

function CopyRow({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-red/12 text-red">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] text-muted">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
      <button
        type="button"
        aria-label={`${label} — nusxalash`}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            haptic.tap();
            setTimeout(() => setCopied(false), 1500);
          } catch {
            /* clipboard unavailable */
          }
        }}
        className="grid h-9 w-9 place-items-center rounded-xl text-muted transition hover:bg-white/5 hover:text-white"
      >
        {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
      </button>
    </div>
  );
}

export default function ProfilePage() {
  const { hash } = useLocation();
  const profile = useProfileStore();
  const { orders, load } = useOrderStore();
  const showToast = useUiStore((s) => s.showToast);
  const tgUser = getTelegramUser();
  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone || '+998');
  const [phoneError, setPhoneError] = useState<string>();

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (hash === '#contact') document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  const dirty = fullName !== profile.fullName || (phone !== profile.phone && phone !== '+998');
  const save = () => {
    if (phone !== '+998' && !isValidUzPhone(phone)) {
      setPhoneError("Raqamni to'liq kiriting: +998 XX XXX XX XX");
      haptic.error();
      return;
    }
    setPhoneError(undefined);
    profile.setProfile({ fullName: fullName.trim(), phone: phone === '+998' ? '' : phone });
    haptic.success();
    showToast('Profil saqlandi');
  };

  const initials = (fullName || tgUser?.first_name || 'M')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  const spent = orders.reduce((n, o) => n + o.total, 0);

  return (
    <div>
      <PageHeader title="Profil" />
      <div className="space-y-5 px-5">
        {/* identity */}
        <section className="relative overflow-hidden rounded-[26px] border border-white/[0.06] bg-gradient-to-br from-card to-surface p-5 card-edge">
          <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-red/20 blur-3xl" />
          <div className="relative flex items-center gap-4">
            {tgUser?.photo_url ? (
              <img src={tgUser.photo_url} alt="" className="h-16 w-16 rounded-[20px] object-cover" />
            ) : (
              <div className="grid h-16 w-16 place-items-center rounded-[20px] bg-red font-display text-xl font-bold shadow-glow">{initials}</div>
            )}
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold">{profile.fullName || 'Mehmon'}</p>
              <p className="text-sm text-muted">{profile.phone || 'Telefon kiritilmagan'}</p>
              <p className="mt-1 text-[11px] font-semibold text-white/45">
                {isTelegram() ? `Telegram${tgUser?.username ? ` · @${tgUser.username}` : ''}` : 'Brauzer rejimi (Telegramdan tashqarida)'}
              </p>
            </div>
          </div>
          <div className="relative mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-black/25 p-3">
              <p className="text-[11px] text-muted">Buyurtmalar</p>
              <p className="font-display text-xl font-bold">{orders.length}</p>
            </div>
            <div className="rounded-2xl bg-black/25 p-3">
              <p className="text-[11px] text-muted">Jami (demo)</p>
              <p className="whitespace-nowrap font-display text-lg font-bold">{formatPrice(spent)}</p>
            </div>
          </div>
        </section>

        {/* edit */}
        <section className="rounded-[24px] border border-white/[0.06] bg-card p-4 card-edge">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-[15px] font-bold">Shaxsiy ma'lumotlar</h2>
            <span className="text-[11px] text-muted">Faqat shu qurilmada</span>
          </div>
          <div className="space-y-4">
            <TextField id="p-name" label="To'liq ism" value={fullName} autoComplete="name" placeholder="Ism Familiya" onChange={(e) => setFullName(e.target.value)} icon={<User className="h-4.5 w-4.5" />} />
            <TextField
              id="p-phone"
              label="Telefon raqami"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              value={phone}
              error={phoneError}
              onChange={(e) => setPhone(formatUzPhone(e.target.value))}
              icon={<Phone className="h-4.5 w-4.5" />}
            />
            <Button block disabled={!dirty} onClick={save}>
              Saqlash
            </Button>
          </div>
        </section>

        {/* previous orders */}
        <section className="rounded-[24px] border border-white/[0.06] bg-card p-4 card-edge">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="font-display text-[15px] font-bold">Oldingi buyurtmalar</h2>
            {orders.length > 0 && (
              <Link to="/orders" className="flex items-center text-sm font-semibold text-red">
                Hammasi <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>
          {orders.length === 0 ? (
            <p className="py-3 text-sm text-muted">Hali buyurtma berilmagan.</p>
          ) : (
            <ul className="divide-y divide-white/[0.06]">
              {orders.slice(0, 3).map((o) => (
                <li key={o.id}>
                  <Link to={`/order/${o.id}`} className="flex items-center gap-3 py-3">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-surface text-muted">
                      <ReceiptText className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{o.id}</p>
                      <p className="text-[11px] text-muted">{formatDateTime(o.createdAt)}</p>
                    </div>
                    <span className="text-sm font-bold">{formatPrice(o.total)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* about */}
        <section className="rounded-[24px] border border-white/[0.06] bg-card p-5 card-edge">
          <Logo size="md" />
          <p className="mt-4 text-sm leading-relaxed text-white/75">
            701 TRUCK — qora food truck ichida joylashgan kofexona va fast food. Cho'g'da pishgan nonkabob, qarsildoq lavash, hot dog va
            yangi damlangan kofe. Buyurtma bering — eshigingizgacha yetkazib beramiz.
          </p>
        </section>

        {/* contact */}
        <section id="contact" className="scroll-mt-24 rounded-[24px] border border-white/[0.06] bg-card p-4 card-edge">
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-[15px] font-bold">Aloqa</h2>
            {restaurant.isDemoContactInfo && <DemoBadge label="Demo ma'lumot" />}
          </div>
          <div className="divide-y divide-white/[0.06]">
            <CopyRow icon={<Phone className="h-4 w-4" />} label="Telefon" value={restaurant.phone} />
            <CopyRow icon={<Send className="h-4 w-4" />} label="Telegram" value={restaurant.telegram} />
            <CopyRow icon={<MapPin className="h-4 w-4" />} label="Manzil" value={restaurant.address} />
            <div className="flex items-center gap-3 py-3">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-red/12 text-red">
                <Clock3 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[11px] text-muted">Ish vaqti</p>
                <p className="text-sm font-semibold">{restaurant.hours.label}</p>
              </div>
            </div>
          </div>
        </section>

        <Link to="/admin" className="flex items-center gap-3 rounded-[20px] border border-dashed border-white/10 p-4 text-sm transition hover:border-white/20">
          <Database className="h-5 w-5 text-muted" />
          <div className="flex-1">
            <p className="font-semibold">Menyu ma'lumotlari (admin preview)</p>
            <p className="text-xs text-muted">Mahsulot va kategoriyalarni ko'rish — demo</p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted" />
        </Link>
        <p className="pb-2 text-center text-[11px] text-white/30">701 TRUCK Mini App · v1.0 · frontend demo</p>
      </div>
    </div>
  );
}
