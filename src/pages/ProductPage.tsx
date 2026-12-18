import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Clock3, Flame, PackageCheck, ShoppingBag, Snowflake, UtensilsCrossed } from 'lucide-react';
import { getProduct, productsByCategory } from '../data/products';
import { categoryById } from '../data/categories';
import { ProductImage } from '../components/product/ProductImage';
import { ProductBadges, ProductCard } from '../components/product/ProductCard';
import { Price } from '../components/product/Price';
import { TiltCard } from '../components/product/TiltCard';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { DemoBadge } from '../components/ui/DemoBadge';
import { useCartStore, useLineQuantity, MAX_QTY, resolveVariant } from '../store/cartStore';
import { useUiStore } from '../store/uiStore';
import { formatPrice } from '../lib/format';
import { haptic, isTelegram } from '../lib/telegram';
import { useTelegramMainButton } from '../hooks/useTelegramButtons';
import { restaurant } from '../config/restaurant';

export default function ProductPage() {
  const { id = '' } = useParams();
  const product = getProduct(id);
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [variantId, setVariantId] = useState(product?.variants?.[0]?.id);
  const add = useCartStore((s) => s.add);
  const inCart = useLineQuantity(id, variantId);
  const showToast = useUiStore((s) => s.showToast);

  const handleAdd = () => {
    if (!product) return;
    add(product.id, qty, variantId);
    haptic.success();
    const v = resolveVariant(product, variantId);
    showToast(`${qty} × ${product.name}${v ? ` (${v.label})` : ''} savatga qo'shildi`);
    setQty(1);
  };

  const variant = product ? resolveVariant(product, variantId) : undefined;
  const unit = variant?.price ?? product?.price ?? 0;
  const native = useTelegramMainButton({
    text: product ? `Savatga qo'shish · ${formatPrice(unit * qty)}` : '',
    visible: !!product?.available,
    onClick: handleAdd,
  });

  if (!product) {
    return (
      <EmptyState
        icon={<UtensilsCrossed className="h-10 w-10" />}
        title="Mahsulot topilmadi"
        text="Bu mahsulot menyudan olib tashlangan bo'lishi mumkin."
        action={
          <Button block onClick={() => navigate('/menu')}>
            Menyuga qaytish
          </Button>
        }
      />
    );
  }

  const category = categoryById(product.categoryId);
  const related = productsByCategory(product.categoryId).filter((p) => p.id !== product.id).slice(0, 4);
  const isCold = product.tags.includes('cold');

  return (
    <div>
      {/* hero image */}
      <div className="relative">
        <TiltCard max={5} className="rounded-b-[34px]">
          <div className="overflow-hidden rounded-b-[34px]">
            <ProductImage src={product.image} alt={product.name} width={1000} eager className="aspect-[1/0.92] w-full" />
          </div>
        </TiltCard>
        <div className="pointer-events-none absolute inset-0 rounded-b-[34px] bg-gradient-to-b from-black/50 via-transparent to-bg/90" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-safe">
          {!isTelegram() ? (
            <button type="button" onClick={() => navigate(-1)} aria-label="Orqaga" className="grid h-11 w-11 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md">
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : (
            <span />
          )}
          <Link to="/cart" className="relative grid h-11 w-11 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md" aria-label="Savat">
            <ShoppingBag className="h-5 w-5" />
          </Link>
        </div>
        <div className="absolute bottom-12 left-2.5 h-8 w-3/4">
          <ProductBadges product={product} />
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.08 }} className="relative -mt-4 px-5">
        <Link to={`/menu?category=${product.categoryId}`} className="text-[11px] font-bold uppercase tracking-[0.22em] text-red">
          {category?.name}
        </Link>
        <h1 className="mt-2 font-display text-[28px] font-extrabold leading-tight">{product.name}</h1>
        <div className="mt-3 flex items-center gap-3">
          <Price value={unit} oldValue={product.oldPrice} size="lg" />
          {product.priceIsDemo && <DemoBadge label="Demo narx" />}
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-white/75">{product.longDescription}</p>

        <div className="mt-5 grid grid-cols-3 gap-2">
          {[
            product.portion
              ? { icon: PackageCheck, label: product.portion, sub: 'uzunligi' }
              : { icon: PackageCheck, label: product.variants ? `${product.variants.length} xil` : 'Pickup', sub: product.variants ? 'hajm' : 'olib ketish' },
            { icon: Clock3, label: `~${restaurant.prepMinutes} daq`, sub: 'tayyorlash' },
            isCold ? { icon: Snowflake, label: 'Sovuq', sub: 'ichimlik' } : { icon: Flame, label: 'Issiq', sub: 'tayyorlanadi' },
          ].map(({ icon: Icon, label, sub }) => (
            <div key={sub} className="rounded-2xl border border-white/[0.06] bg-card px-3 py-3">
              <Icon className="h-4.5 w-4.5 text-red" />
              <p className="mt-2 text-sm font-bold">{label}</p>
              <p className="text-[11px] text-muted">{sub}</p>
            </div>
          ))}
        </div>

        {product.variants && (
          <div className="mt-6">
            <p className="mb-2.5 text-sm font-semibold">Hajmni tanlang</p>
            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Hajm">
              {product.variants.map((v) => {
                const active = v.id === variant?.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      haptic.select();
                      setVariantId(v.id);
                    }}
                    className={`relative rounded-2xl border p-3.5 text-left transition ${active ? 'border-red bg-red/12' : 'border-white/8 bg-card hover:border-white/15'}`}
                  >
                    {active && <motion.span layoutId="variant-ring" className="absolute inset-0 rounded-2xl ring-2 ring-red" transition={{ type: 'spring', stiffness: 500, damping: 35 }} />}
                    <p className="relative text-sm font-bold">{v.label}</p>
                    <p className="relative mt-0.5 font-display text-[15px] font-bold text-white/90">{formatPrice(v.price)}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* quantity + add */}
        <div className="mt-6 rounded-[24px] border border-white/[0.06] bg-card p-4 card-edge">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Miqdor</p>
              <p className="text-xs text-muted">{inCart > 0 ? `Savatda: ${inCart} ta` : `Maks. ${MAX_QTY} ta`}</p>
            </div>
            <QuantityStepper value={qty} onChange={setQty} max={Math.max(1, MAX_QTY - inCart)} size="lg" />
          </div>
          {!native && (
            <Button block size="lg" className="mt-4" disabled={!product.available || inCart >= MAX_QTY} onClick={handleAdd} icon={<ShoppingBag className="h-5 w-5" />}>
              Savatga qo'shish · {formatPrice(unit * qty)}
            </Button>
          )}
          {inCart > 0 && (
            <Link to="/cart" className="mt-3 block text-center text-sm font-bold text-red">
              Savatga o'tish →
            </Link>
          )}
        </div>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3.5 font-display text-lg font-bold">Bu ham yoqishi mumkin</h2>
            <div className="grid grid-cols-2 gap-3">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </motion.div>
    </div>
  );
}
