import { formatPrice } from '../../lib/format';

interface Props {
  value: number;
  oldValue?: number;
  size?: 'sm' | 'md' | 'lg';
  /** shows "… dan" for products with several sizes */
  from?: boolean;
}

export function Price({ value, oldValue, size = 'md', from = false }: Props) {
  const cls = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-[13px]' : 'text-[15px]';
  return (
    <div className="flex flex-wrap items-baseline gap-x-1.5">
      <span className={`whitespace-nowrap font-display font-bold text-white ${cls}`}>{formatPrice(value)}</span>
      {from && <span className="text-[11px] font-semibold text-muted">dan</span>}
      {oldValue && <span className="whitespace-nowrap text-[11px] font-semibold text-muted line-through">{formatPrice(oldValue)}</span>}
    </div>
  );
}
