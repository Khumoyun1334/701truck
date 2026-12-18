import type { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface Props {
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, text, action }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center px-8 py-16 text-center"
    >
      <div className="relative mb-6 grid h-24 w-24 place-items-center rounded-[30px] border border-white/8 bg-card text-red card-edge">
        <div className="absolute inset-0 rounded-[30px] bg-red/10 blur-2xl" />
        <div className="relative">{icon}</div>
      </div>
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted">{text}</p>
      {action && <div className="mt-7 w-full max-w-xs">{action}</div>}
    </motion.div>
  );
}
