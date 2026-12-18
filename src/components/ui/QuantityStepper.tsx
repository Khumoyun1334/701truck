import { Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { haptic } from '../../lib/telegram';

interface Props {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  size?: 'sm' | 'lg';
}

export function QuantityStepper({ value, onChange, min = 1, max = 20, size = 'sm' }: Props) {
  const lg = size === 'lg';
  const btn = `grid place-items-center rounded-full transition active:scale-90 disabled:opacity-30 ${lg ? 'h-12 w-12' : 'h-8 w-8'}`;
  const change = (v: number) => {
    haptic.select();
    onChange(v);
  };
  return (
    <div className={`inline-flex items-center rounded-full border border-white/8 bg-surface ${lg ? 'gap-2 p-1' : 'gap-1 p-0.5'}`}>
      <button type="button" aria-label="Kamaytirish" className={`${btn} bg-white/5 text-white hover:bg-white/10`} disabled={value <= min} onClick={() => change(value - 1)}>
        <Minus className={lg ? 'h-5 w-5' : 'h-4 w-4'} />
      </button>
      <div className={`relative overflow-hidden text-center font-display font-bold tabular-nums ${lg ? 'w-10 text-xl' : 'w-6 text-sm'}`}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={value} className="block" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }} transition={{ duration: 0.18 }}>
            {value}
          </motion.span>
        </AnimatePresence>
      </div>
      <button type="button" aria-label="Ko'paytirish" className={`${btn} bg-red text-white hover:brightness-110`} disabled={value >= max} onClick={() => change(value + 1)}>
        <Plus className={lg ? 'h-5 w-5' : 'h-4 w-4'} />
      </button>
    </div>
  );
}
