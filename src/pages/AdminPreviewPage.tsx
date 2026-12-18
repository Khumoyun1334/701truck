import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileCode2, Search } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { DemoNotice } from '../components/ui/DemoBadge';
import { ProductImage } from '../components/product/ProductImage';
import { categories } from '../data/categories';
import { products } from '../data/products';
import { formatPrice } from '../lib/format';
import type { CategoryId } from '../types';

/** Read-only preview of the centralized menu data. Not a real admin panel. */
export default function AdminPreviewPage() {
  const [cat, setCat] = useState<CategoryId | 'all'>('all');
  const [q, setQ] = useState('');
  const rows = useMemo(
    () => products.filter((p) => (cat === 'all' || p.categoryId === cat) && p.name.toLowerCase().includes(q.toLowerCase())),
    [cat, q],
  );
  const avg = Math.round(products.reduce((n, p) => n + p.price, 0) / products.length);

  return (
    <div>
      <PageHeader title="Menyu ma'lumotlari" subtitle="Admin preview · faqat ko'rish" back />
      <div className="space-y-4 px-5">
        <DemoNotice>
          Bu haqiqiy admin panel emas. Mahsulotlarni o'zgartirish uchun <code className="font-bold">src/data/products.ts</code> va{' '}
          <code className="font-bold">src/data/categories.ts</code> fayllarini tahrirlang.
        </DemoNotice>
        <div className="grid grid-cols-3 gap-2">
          {[
            { l: 'Mahsulot', v: products.length },
            { l: 'Kategoriya', v: categories.length },
            { l: "O'rtacha narx", v: formatPrice(avg) },
          ].map((s) => (
            <div key={s.l} className="rounded-2xl border border-white/[0.06] bg-card p-3">
              <p className="text-[11px] text-muted">{s.l}</p>
              <p className="mt-1 truncate font-display text-sm font-bold">{s.v}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <label className="flex h-11 flex-1 items-center gap-2 rounded-xl border border-white/8 bg-surface px-3">
            <Search className="h-4 w-4 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Qidirish" className="w-full bg-transparent outline-none placeholder:text-white/30" />
          </label>
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as CategoryId | 'all')}
            className="h-11 rounded-xl border border-white/8 bg-surface px-3 text-sm font-semibold outline-none"
            aria-label="Kategoriya"
          >
            <option value="all">Hammasi</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="overflow-hidden rounded-[20px] border border-white/[0.06] bg-card">
          {rows.map((p) => (
            <Link key={p.id} to={`/product/${p.id}`} className="flex items-center gap-3 border-b border-white/[0.05] p-3 last:border-0 hover:bg-white/[0.02]">
              <ProductImage src={p.image} alt={p.name} width={100} className="h-11 w-11 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{p.name}</p>
                <p className="truncate font-mono text-[10px] text-muted">
                  {p.id} · {categories.find((c) => c.id === p.categoryId)?.name}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold">{p.variants ? p.variants.map((v) => formatPrice(v.price)).join(" / ") : formatPrice(p.price)}</p>
                <p className={`text-[10px] font-semibold ${p.priceIsDemo ? 'text-warn' : p.available ? 'text-success' : 'text-red'}`}>{p.priceIsDemo ? 'Demo narx' : p.available ? 'Menyudan' : "Yo'q"}</p>
              </div>
            </Link>
          ))}
          {rows.length === 0 && <p className="p-6 text-center text-sm text-muted">Topilmadi</p>}
        </div>
        <p className="flex items-center justify-center gap-1.5 pb-2 text-[11px] text-muted">
          <FileCode2 className="h-3.5 w-3.5" /> Ma'lumotlar manbai: src/data/*.ts
        </p>
      </div>
    </div>
  );
}
