import { Link } from 'react-router-dom';
import { Flame, Sparkles } from 'lucide-react';
import type { Product } from '../../types';
import { ProductImage } from './ProductImage';
import { Price } from './Price';
import { AddToCartButton } from './AddToCartButton';
import { TiltCard } from './TiltCard';

export function ProductBadges({ product }: { product: Product }) {
  return (
    <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
      {product.oldPrice && (
        <span className="rounded-full bg-red px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white">
          -{Math.round((1 - product.price / product.oldPrice) * 100)}%
        </span>
      )}
      {product.tags.includes('new') && (
        <span className="flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
          <Sparkles className="h-3 w-3 text-red" /> Yangi
        </span>
      )}
      {product.tags.includes('spicy') && (
        <span className="grid h-5 w-5 place-items-center rounded-full bg-black/60 backdrop-blur" title="Achchiq">
          <Flame className="h-3 w-3 text-red" />
        </span>
      )}
    </div>
  );
}

/** Grid card used in the menu. The add button sits outside the link so controls are never nested. */
export function ProductCard({ product }: { product: Product }) {
  const to = `/product/${product.id}`;
  return (
    <TiltCard className="h-full rounded-[22px]">
      <div className="flex h-full flex-col overflow-hidden rounded-[22px] border border-white/[0.06] bg-card card-edge transition-colors hover:border-white/12">
        <Link to={to} className="block">
          <div className="relative">
            <ProductImage src={product.image} alt={product.name} className="aspect-[4/3.4] w-full" />
            <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-card to-transparent" />
            <ProductBadges product={product} />
          </div>
          <div className="px-3.5 pt-1.5">
            <h3 className="line-clamp-1 text-[15px] font-bold text-white">{product.name}</h3>
            <p className="mt-1 line-clamp-2 min-h-[2.4em] text-xs leading-[1.2rem] text-muted">{product.description}</p>
          </div>
        </Link>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 px-3.5 pb-3.5 pt-3">
          <Price value={product.price} oldValue={product.oldPrice} size="sm" from={!!product.variants?.length} />
          <div className="ml-auto">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>
    </TiltCard>
  );
}

/** Wide card for horizontal rails on the homepage. */
export function ProductRailCard({ product }: { product: Product }) {
  const to = `/product/${product.id}`;
  return (
    <TiltCard className="w-[250px] shrink-0 snap-start rounded-[24px]">
      <div className="overflow-hidden rounded-[24px] border border-white/[0.06] bg-card card-edge">
        <Link to={to} className="block">
          <div className="relative">
            <ProductImage src={product.image} alt={product.name} width={600} className="aspect-[5/4] w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-card via-card/10 to-transparent" />
            <ProductBadges product={product} />
            {(product.portion || product.variants) && (
              <span className="absolute right-3 top-3 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white/85 backdrop-blur">
                {product.portion ?? product.variants!.map((v) => v.label).join(' / ')}
              </span>
            )}
          </div>
          <div className="-mt-6 px-4">
            <h3 className="relative line-clamp-1 font-display text-base font-bold text-white">{product.name}</h3>
            <p className="mt-1 line-clamp-1 text-xs text-muted">{product.description}</p>
          </div>
        </Link>
        <div className="flex items-center justify-between px-4 pb-4 pt-3">
          <Price value={product.price} oldValue={product.oldPrice} from={!!product.variants?.length} />
          <AddToCartButton product={product} />
        </div>
      </div>
    </TiltCard>
  );
}
