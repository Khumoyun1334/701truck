import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';

export function Toast() {
  const toast = useUiStore((s) => s.toast);
  return (
    <div className="pointer-events-none fixed inset-x-0 z-[60] flex justify-center px-5" style={{ bottom: 'calc(var(--nav-height) + var(--safe-bottom) + 20px)' }}>
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold surface-glass card-edge"
            role="status"
          >
            <CheckCircle2 className="h-5 w-5 text-success" />
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
