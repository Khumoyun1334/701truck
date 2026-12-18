import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  eyebrow?: string;
  title: string;
  action?: { label: string; to: string };
}

export function SectionHeader({ eyebrow, title, action }: Props) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4 px-5">
      <div>
        {eyebrow && <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.22em] text-red">{eyebrow}</p>}
        <h2 className="font-display text-[19px] font-bold leading-tight text-white">{title}</h2>
      </div>
      {action && (
        <Link to={action.to} className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-muted transition hover:text-white">
          {action.label}
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
