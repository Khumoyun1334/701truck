import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Logo } from '../brand/Logo';
import { hasWebGL } from '../../lib/webgl';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useUiStore } from '../../store/uiStore';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { INTRO } from '../three/introTimeline';

const IntroTruckScene = lazy(() => import('../three/IntroTruckScene'));

/**
 * Opening sequence: black screen → red headlights → truck drives in → logo → homepage.
 * Reduced motion / no WebGL: a short logo reveal only. Always skippable.
 */
export function IntroOverlay() {
  const finishIntro = useUiStore((s) => s.finishIntro);
  const reduced = useReducedMotion();
  const use3D = hasWebGL() && !reduced;
  const [ready, setReady] = useState(!use3D);
  const [showLogo, setShowLogo] = useState(false);
  const [leaving, setLeaving] = useState(false);

  const leave = useCallback(() => setLeaving(true), []);

  useEffect(() => {
    if (!ready) return;
    const logoAt = use3D ? INTRO.logo : 0.25;
    const doneAt = use3D ? INTRO.done : 1.6;
    const t1 = setTimeout(() => setShowLogo(true), logoAt * 1000);
    const t2 = setTimeout(leave, doneAt * 1000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ready, use3D, leave]);

  // Safety net: if the 3D chunk is slow to load, never trap the user on a black screen.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 6000);
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence onExitComplete={finishIntro}>
      {!leaving && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] overflow-hidden bg-bg"
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          {use3D && (
            <ErrorBoundary fallback={null}>
              <Suspense fallback={null}>
                <div className="absolute inset-0">
                  <IntroTruckScene onReady={() => setReady(true)} />
                </div>
              </Suspense>
            </ErrorBoundary>
          )}

          {/* vignette */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(8,9,13,0.85)_100%)]" />

          <AnimatePresence>
            {showLogo && (
              <motion.div
                className="absolute inset-x-0 top-[14%] flex flex-col items-center gap-4"
                initial={{ opacity: 0, y: 16, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <Logo size="lg" showTagline={false} />
                <motion.div
                  className="h-px w-40 bg-gradient-to-r from-transparent via-red to-transparent"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.3, duration: 0.8 }}
                />
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted">Mazali ta'm yo'lda</p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            type="button"
            onClick={leave}
            className="absolute right-4 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/70 backdrop-blur transition hover:text-white"
            style={{ bottom: 'calc(var(--safe-bottom) + 24px)' }}
          >
            O'tkazib yuborish
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
