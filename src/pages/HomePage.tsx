import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Banknote, Clock3, Coffee, Flame, MapPin, Plus, ShoppingBag, Timer } from 'lucide-react';
import { Logo } from '../components/brand/Logo';
import { CartIconButton } from '../components/layout/CartIconButton';
import { HeroTruck } from '../components/three/HeroTruck';
import { SectionHeader } from '../components/ui/SectionHeader';
import { Button } from '../components/ui/Button';
import { ProductRailCard } from '../components/product/ProductCard';
import { ProductImage } from '../components/product/ProductImage';
import { Price } from '../components/product/Price';
import { DemoBadge } from '../components/ui/DemoBadge';
import { categories } from '../data/categories';
import { popularProducts, productsByCategory } from '../data/products';
import { offers, offerTotal, type Offer } from '../data/offers';
import { useCartStore } from '../store/cartStore';
import { useUiStore } from '../store/uiStore';
import { restaurant } from '../config/restaurant';
import { useDisplayFirstName } from '../store/profileStore';
import { haptic } from '../lib/telegram';

const fadeUp = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as const },
};

function HomeHeader() {
  const name = useDisplayFirstName();
  return (
    <header className="relative z-20 flex items-center justify-between px-5 pt-safe">
      <Logo size="sm" />
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-[11px] font-medium text-muted">Xush kelibsiz{name ? ',' : ''}</p>
          <p className="max-w-[120px] truncate text-sm font-bold">{name || 'Mehmon'}</p>
        </div>
        <CartIconButton />
      </div>
    </header>
  );
}

function Hero() {
  const navigate = useNavigate();
  return (
    <section className="relative -mt-14 overflow-hidden">
      {/* ambient red glow */}
      <div className="pointer-events-none absolute left-1/2 top-[18%] h-72 w-72 -translate-x-1/2 rounded-full bg-red/25 blur-[110px]" />
      <div className="relative h-[clamp(340px,52vh,470px)]">
        <HeroTruck />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-bg to-transparent" />
      </div>
      <div className="relative z-10 -mt-14 px-5">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-red/30 bg-red/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-red">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red" />
            Coffee & Fast Food
          </span>
          <h1 className="mt-4 font-display text-[clamp(30px,8.6vw,42px)] font-extrabold leading-[1.05] tracking-tight">
            Mazali ta'm, <span className="text-gradient-red">701 TRUCK</span> bilan!
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">Sevimli ta'mlaringizni tanlang.</p>
          <div className="mt-6 flex gap-3">
            <Button
              size="lg"
              className="flex-1"
              onClick={() => {
                haptic.impact('medium');
                navigate('/menu');
              }}
              icon={<ShoppingBag className="h-5 w-5" />}
            >
              Menyuni ko'rish
            </Button>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            {[
              { icon: Clock3, label: restaurant.hours.is24h ? '24/7' : restaurant.hours.label, sub: 'ochiq' },
              { icon: MapPin, label: 'Bepul', sub: 'yetkazish' },
              { icon: Banknote, label: 'Naqd pul', sub: "to'lov" },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="rounded-2xl border border-white/[0.06] bg-card/70 px-2 py-3">
                <Icon className="mx-auto h-4.5 w-4.5 text-red" />
                <p className="mt-1.5 text-[12px] font-bold">{label}</p>
                <p className="text-[10px] text-muted">{sub}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function PopularSection() {
  const items = popularProducts();
  return (
    <motion.section {...fadeUp} className="mt-12">
      <SectionHeader eyebrow="Top tanlov" title="Mashhur mahsulotlar" action={{ label: 'Hammasi', to: '/menu' }} />
      <div className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-px-5 px-5 pb-4">
        {items.map((p) => (
          <ProductRailCard key={p.id} product={p} />
        ))}
      </div>
    </motion.section>
  );
}

function MenuSection() {
  return (
    <motion.section {...fadeUp} className="mt-8">
      <SectionHeader eyebrow="Kategoriyalar" title="Bizning menyu" action={{ label: 'Menyu', to: '/menu' }} />
      <div className="grid grid-cols-2 gap-3 px-5">
        {categories.map((c, i) => (
          <Link
            key={c.id}
            to={`/menu?category=${c.id}`}
            className={`group relative overflow-hidden rounded-[22px] border border-white/[0.06] card-edge ${i === 0 || (i === categories.length - 1 && categories.length % 2 === 0) ? 'col-span-2 h-40' : 'h-32'}`}
          >
            <ProductImage src={c.image} alt={c.name} width={i === 0 || i === categories.length - 1 ? 800 : 420} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/5" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-3.5">
              <div>
                <p className="font-display text-[15px] font-bold leading-tight">{c.name}</p>
                <p className="mt-0.5 text-[11px] text-white/65">{productsByCategory(c.id).length} ta mahsulot</p>
              </div>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-white/10 backdrop-blur transition group-hover:bg-red">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </motion.section>
  );
}

function OffersSection() {
  const add = useCartStore((st) => st.add);
  const showToast = useUiStore((st) => st.showToast);
  const addOffer = (offer: Offer) => {
    for (const i of offer.items) add(i.productId, i.quantity, i.variantId);
    haptic.success();
    showToast(`${offer.title} savatga qo'shildi`);
  };
  return (
    <motion.section {...fadeUp} className="mt-12">
      <SectionHeader eyebrow="Kombo" title="Maxsus takliflar" />
      <div className="space-y-3 px-5">
        {offers.map((o, i) => (
          <div key={o.id} className="relative flex items-center gap-4 overflow-hidden rounded-[24px] border border-white/[0.06] bg-card p-3 card-edge">
            {i === 0 && <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-red/20 blur-3xl" />}
            <ProductImage src={o.image} alt={o.title} width={300} className="h-24 w-24 shrink-0 rounded-[18px]" />
            <div className="relative min-w-0 flex-1">
              <span className="inline-flex items-center gap-1 rounded-full bg-red/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-red">
                <Flame className="h-3 w-3" /> Kombo
              </span>
              <h3 className="mt-2 truncate font-display text-[15px] font-bold">{o.title}</h3>
              <p className="mt-0.5 line-clamp-2 text-xs text-muted">{o.subtitle}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <Price value={offerTotal(o)} size="sm" />
                <button
                  type="button"
                  onClick={() => addOffer(o)}
                  aria-label={`${o.title} — savatga qo'shish`}
                  className="flex items-center gap-1 rounded-full bg-red px-3 py-1.5 text-xs font-bold shadow-glow transition active:scale-95"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={3} /> Qo'shish
                </button>
              </div>
            </div>
          </div>
        ))}
        <p className="px-1 text-[11px] text-muted">Kombo narxi — mahsulotlarning oddiy menyu narxlari yig'indisi.</p>
      </div>
    </motion.section>
  );
}

const reasons = [
  { icon: Clock3, title: '24/7 ochiq', text: 'Kechayu kunduz — istalgan vaqtda buyurtma bering.' },
  { icon: Coffee, title: 'Kofe 2 xil hajmda', text: "Katta yoki kichkina — o'zingizga qulayini tanlang." },
  { icon: Timer, title: 'Navbatsiz', text: "Buyurtma bering — issiq holda eshigingizgacha yetkazamiz." },
  { icon: Banknote, title: 'Oddiy to‘lov', text: 'Yetkazib berilganda kuryerga naqd pul bilan to‘laysiz.' },
];

function WhySection() {
  return (
    <motion.section {...fadeUp} className="mt-12 px-5">
      <div className="mb-4">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.22em] text-red">Afzalliklar</p>
        <h2 className="font-display text-[19px] font-bold">Nima uchun 701 TRUCK?</h2>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {reasons.map(({ icon: Icon, title, text }) => (
          <div key={title} className="rounded-[22px] border border-white/[0.06] bg-card p-4 card-edge">
            <div className="grid h-10 w-10 place-items-center rounded-2xl bg-red/12 text-red">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-bold">{title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-muted">{text}</p>
          </div>
        ))}
      </div>
    </motion.section>
  );
}

function InfoSection() {
  return (
    <motion.section {...fadeUp} className="mt-12 px-5">
      <div className="relative overflow-hidden rounded-[26px] border border-white/[0.06] bg-gradient-to-br from-card to-surface p-5 card-edge">
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-red/15 blur-3xl" />
        <div className="flex items-center justify-between">
          <Logo size="sm" />
          {restaurant.isDemoContactInfo && <DemoBadge label="Demo ma'lumot" />}
        </div>
        <div className="mt-5 space-y-3.5 text-sm">
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red" />
            <div>
              <p className="font-semibold">{restaurant.address}</p>
              <p className="text-xs text-muted">Oshxona manzili · shahar bo'ylab yetkazib beramiz</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Clock3 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red" />
            <div>
              <p className="font-semibold">{restaurant.hours.label}</p>
              <p className="text-xs text-muted">Bepul yetkazib berish</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Banknote className="mt-0.5 h-4.5 w-4.5 shrink-0 text-red" />
            <div>
              <p className="font-semibold">Faqat naqd pul</p>
              <p className="text-xs text-muted">Yetkazib berilganda to'lanadi</p>
            </div>
          </div>
        </div>
        <Link to="/profile#contact" className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-red">
          Aloqa ma'lumotlari <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <p className="mt-8 text-center text-[11px] text-white/30">© {new Date().getFullYear()} 701 TRUCK · Coffee & Fast Food</p>
    </motion.section>
  );
}

export default function HomePage() {
  return (
    <div className="relative">
      <HomeHeader />
      <Hero />
      <PopularSection />
      <MenuSection />
      <OffersSection />
      <WhySection />
      <InfoSection />
    </div>
  );
}
