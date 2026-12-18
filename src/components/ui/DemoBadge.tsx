import type { ReactNode } from 'react';
import { FlaskConical } from 'lucide-react';

export function DemoBadge({ label = 'DEMO', className = '' }: { label?: string; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-warn/30 bg-warn/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-warn ${className}`}
    >
      <FlaskConical className="h-3 w-3" />
      {label}
    </span>
  );
}

export function DemoNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-2xl border border-warn/25 bg-warn/[0.07] p-3.5 text-[13px] leading-relaxed text-warn/95">
      <FlaskConical className="mt-0.5 h-4 w-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}
