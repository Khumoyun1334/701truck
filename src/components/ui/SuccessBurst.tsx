import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/** Animated confirmation mark: rings, drawn check and a burst of red sparks. */
export function SuccessBurst() {
  const reduced = useReducedMotion();
  const sparks = Array.from({ length: 14 }, (_, i) => (i / 14) * Math.PI * 2);
  return (
    <div className="relative mx-auto grid h-40 w-40 place-items-center">
      {!reduced &&
        [0, 1].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border border-red/40"
            initial={{ scale: 0.5, opacity: 0.9 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1.8, delay: 0.35 + i * 0.5, repeat: Infinity, ease: 'easeOut' }}
          />
        ))}
      {!reduced &&
        sparks.map((a, i) => (
          <motion.span
            key={i}
            className={`absolute h-1.5 w-1.5 rounded-full ${i % 3 === 0 ? 'bg-white' : 'bg-red'}`}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: Math.cos(a) * 82, y: Math.sin(a) * 82, opacity: [0, 1, 0], scale: [0.4, 1.2, 0.6] }}
            transition={{ duration: 1.1, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      <motion.div
        className="relative grid h-28 w-28 place-items-center rounded-full bg-gradient-to-b from-[#ff4155] to-red-deep shadow-[0_20px_60px_-10px_rgba(255,38,61,0.7)]"
        initial={reduced ? { opacity: 0 } : { scale: 0.2, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 17 }}
      >
        <span className="absolute inset-1 rounded-full bg-gradient-to-b from-white/25 to-transparent" />
        <svg viewBox="0 0 52 52" className="relative h-14 w-14" fill="none">
          <motion.path
            d="M14 27 L23 36 L39 18"
            stroke="white"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ pathLength: reduced ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.5, delay: 0.3, ease: 'easeOut' }}
          />
        </svg>
      </motion.div>
    </div>
  );
}
