import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { isTelegram } from '../../lib/telegram';

interface Props {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: ReactNode;
}

/** Sticky page title. In Telegram the native BackButton is used; in the browser we render our own. */
export function PageHeader({ title, subtitle, back = false, right }: Props) {
  const navigate = useNavigate();
  const showBack = back && !isTelegram();
  return (
    <header className="sticky top-0 z-30 -mb-px bg-bg/80 px-5 pb-3 pt-safe backdrop-blur-xl">
      <div className="flex min-h-11 items-center gap-3">
        {showBack && (
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="Orqaga"
            className="-ml-1.5 grid h-10 w-10 place-items-center rounded-full bg-card text-white transition hover:bg-[#22242d]"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[22px] font-bold leading-tight">{title}</h1>
          {subtitle && <p className="truncate text-[13px] text-muted">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  );
}
