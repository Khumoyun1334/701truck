import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { categories } from '../../data/categories';
import type { CategoryId } from '../../types';
import { haptic } from '../../lib/telegram';

interface Props {
  active: CategoryId | 'all';
  onChange: (id: CategoryId | 'all') => void;
  counts: Record<string, number>;
}

/** Horizontally scrolling category pills with an animated active indicator. */
export function CategoryTabs({ active, onChange, counts }: Props) {
  const rail = useRef<HTMLDivElement>(null);
  const items: { id: CategoryId | 'all'; name: string }[] = [{ id: 'all', name: 'Hammasi' }, ...categories];

  useEffect(() => {
    const el = rail.current?.querySelector<HTMLElement>(`[data-cat="${active}"]`);
    el?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, [active]);

  return (
    <div ref={rail} className="no-scrollbar flex gap-2 overflow-x-auto px-5 py-1" role="tablist" aria-label="Kategoriyalar">
      {items.map((c) => {
        const isActive = c.id === active;
        return (
          <button
            key={c.id}
            data-cat={c.id}
            role="tab"
            aria-selected={isActive}
            type="button"
            onClick={() => {
              haptic.select();
              onChange(c.id);
            }}
            className={`relative shrink-0 rounded-full px-4 py-2.5 text-sm font-bold transition-colors ${isActive ? 'text-white' : 'text-muted hover:text-white'}`}
          >
            {isActive && (
              <motion.span
                layoutId="cat-pill"
                className="absolute inset-0 rounded-full bg-red shadow-glow"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
              />
            )}
            {!isActive && <span className="absolute inset-0 rounded-full border border-white/8 bg-card" />}
            <span className="relative flex items-center gap-1.5">
              {c.name}
              <span className={`text-[11px] font-semibold ${isActive ? 'text-white/75' : 'text-white/30'}`}>{counts[c.id] ?? 0}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
