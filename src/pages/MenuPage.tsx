import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SearchX, X } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { CategoryTabs } from '../components/product/CategoryTabs';
import { ProductCard } from '../components/product/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';
import { DemoBadge } from '../components/ui/DemoBadge';
import { CartIconButton } from '../components/layout/CartIconButton';
import { Button } from '../components/ui/Button';
import { categories } from '../data/categories';
import { hasDemoPrices, products } from '../data/products';
import type { CategoryId, Product } from '../types';

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[ʻʼ‘’`']/g, "'")
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '');

function matches(p: Product, q: string) {
  if (!q) return true;
  const cat = categories.find((c) => c.id === p.categoryId);
  return normalize(`${p.name} ${p.description} ${cat?.name ?? ''} ${cat?.keywords ?? ''}`).includes(q);
}

const isCategory = (v: string | null): v is CategoryId => !!v && categories.some((c) => c.id === v);

export default function MenuPage() {
  const [params, setParams] = useSearchParams();
  const raw = params.get('category');
  const active: CategoryId | 'all' = isCategory(raw) ? raw : 'all';
  const [query, setQuery] = useState('');
  const q = normalize(query.trim());

  const setActive = (id: CategoryId | 'all') => {
    const next = new URLSearchParams(params);
    if (id === 'all') next.delete('category');
    else next.set('category', id);
    setParams(next, { replace: true });
  };

  const searched = useMemo(() => products.filter((p) => matches(p, q)), [q]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: searched.length };
    for (const p of searched) c[p.categoryId] = (c[p.categoryId] ?? 0) + 1;
    return c;
  }, [searched]);

  const sections = useMemo(
    () =>
      categories
        .filter((c) => active === 'all' || c.id === active)
        .map((c) => ({ category: c, items: searched.filter((p) => p.categoryId === c.id) }))
        .filter((s) => s.items.length > 0),
    [active, searched],
  );

  return (
    <div>
      <PageHeader title="Menyu" subtitle={`${products.length} ta mahsulot · ${categories.length} kategoriya`} right={<CartIconButton />} />

      <div className="sticky top-[calc(var(--safe-top)+68px)] z-20 bg-bg/80 pb-3 backdrop-blur-xl">
        <div className="px-5">
          <label className="flex h-12 items-center gap-3 rounded-2xl border border-white/8 bg-surface px-4 transition focus-within:border-red/60">
            <Search className="h-5 w-5 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Mahsulot qidirish..."
              aria-label="Mahsulot qidirish"
              className="h-full flex-1 bg-transparent text-[16px] font-medium outline-none placeholder:text-white/30"
              enterKeyHint="search"
            />
            {query && (
              <button type="button" aria-label="Tozalash" onClick={() => setQuery('')} className="grid h-7 w-7 place-items-center rounded-full bg-white/8 text-white/70">
                <X className="h-4 w-4" />
              </button>
            )}
          </label>
        </div>
        <div className="mt-3">
          <CategoryTabs active={active} onChange={setActive} counts={counts} />
        </div>
      </div>

      <div className="h-3" />

      <AnimatePresence mode="popLayout">
        {sections.length === 0 ? (
          <EmptyState
            key="empty"
            icon={<SearchX className="h-10 w-10" />}
            title="Hech narsa topilmadi"
            text={`"${query}" bo'yicha mahsulot topilmadi. Boshqa so'z bilan qidirib ko'ring.`}
            action={
              <Button variant="secondary" block onClick={() => { setQuery(''); setActive('all'); }}>
                Qidiruvni tozalash
              </Button>
            }
          />
        ) : (
          sections.map(({ category, items }) => (
            <motion.section key={category.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mb-8 px-5">
              <div className="mb-3.5 flex items-baseline justify-between">
                <h2 className="shrink-0 font-display text-lg font-bold">{category.name}</h2>
                <span className="ml-3 truncate text-xs text-muted">{category.tagline}</span>
              </div>
              {hasDemoPrices(items) && (
                <p className="-mt-2 mb-3.5 flex items-center gap-2 text-[11px] text-muted">
                  <DemoBadge label="Demo" /> Namuna mahsulotlar — haqiqiy menyuda yo'q
                </p>
              )}
              <div className="grid grid-cols-2 gap-3">
                {items.map((p, i) => (
                  <motion.div key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3), duration: 0.4 }}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </div>
            </motion.section>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}
