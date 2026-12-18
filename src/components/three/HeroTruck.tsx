import { lazy, Suspense } from 'react';
import { hasWebGL } from '../../lib/webgl';
import { useInView } from '../../hooks/useInView';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { StaticTruck } from './StaticTruck';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const HeroTruckScene = lazy(() => import('./HeroTruckScene'));

/** Lazy-loaded 3D hero with a static fallback for no-WebGL devices, load time and runtime errors. */
export function HeroTruck() {
  const { ref, inView } = useInView<HTMLDivElement>('80px');
  const reduced = useReducedMotion();
  const fallback = (
    <div className="absolute inset-0 grid place-items-center px-6">
      <StaticTruck className="w-full max-w-md drop-shadow-[0_20px_40px_rgba(255,38,61,0.25)]" />
    </div>
  );

  return (
    <div ref={ref} className="relative h-full w-full touch-pan-y">
      {hasWebGL() ? (
        <ErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <HeroTruckScene active={inView} reducedMotion={reduced} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
