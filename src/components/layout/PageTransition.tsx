import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function PageTransition({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.main
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0, transition: { duration: 0.1 } } : { opacity: 0, y: -6, transition: { duration: 0.15 } }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      className="relative z-[2] mx-auto min-h-[var(--app-height)] max-w-[560px] pb-nav"
    >
      {children}
    </motion.main>
  );
}
