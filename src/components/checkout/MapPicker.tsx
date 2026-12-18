import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Check, LocateFixed, Loader2, MapPin, X } from 'lucide-react';
import { getDeviceLocation, haptic } from '../../lib/telegram';
import type { GeoPoint } from '../../types';

/** Tashkent centre — used when the customer has not picked a point yet. */
const DEFAULT_CENTER: GeoPoint = { lat: 41.311081, lng: 69.279737 };

interface Props {
  initial: GeoPoint | null;
  onConfirm: (p: GeoPoint) => void;
  onClose: () => void;
}

/** Full-screen map: the customer moves the map under a fixed pin, then confirms. */
export default function MapPicker({ initial, onConfirm, onClose }: Props) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const [center, setCenter] = useState<GeoPoint>(initial ?? DEFAULT_CENTER);
  const [locating, setLocating] = useState(false);
  const [locateError, setLocateError] = useState<string | null>(null);

  useEffect(() => {
    if (!el.current) return;
    const start = initial ?? DEFAULT_CENTER;
    const m = L.map(el.current, { zoomControl: false, attributionControl: true }).setView([start.lat, start.lng], initial ? 17 : 12);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(m);
    m.on('move', () => {
      const c = m.getCenter();
      setCenter({ lat: c.lat, lng: c.lng });
    });
    map.current = m;
    // The sheet animates in; recompute the size once it has settled.
    const t = setTimeout(() => m.invalidateSize(), 250);
    return () => {
      clearTimeout(t);
      m.remove();
      map.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const locate = async () => {
    setLocating(true);
    setLocateError(null);
    const p = await getDeviceLocation();
    setLocating(false);
    if (!p) {
      setLocateError("Joylashuvni aniqlab bo'lmadi. Ruxsat bering yoki xaritadan belgilang.");
      haptic.error();
      return;
    }
    haptic.tap();
    map.current?.flyTo([p.lat, p.lng], 17, { duration: 0.8 });
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-bg" role="dialog" aria-modal="true" aria-label="Joylashuvni tanlash">
      <div className="pt-safe flex items-center justify-between gap-3 px-4 pb-3">
        <div>
          <h2 className="font-display text-base font-bold">Joylashuvni belgilang</h2>
          <p className="text-xs text-muted">Xaritani suring — pin turgan joy tanlanadi</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Yopish" className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06]">
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex-1 overflow-hidden">
        <div ref={el} className="absolute inset-0" />
        {/* Fixed centre pin; its tip marks the chosen point. */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[500] -translate-x-1/2 -translate-y-full">
          <MapPin className="h-11 w-11 fill-red text-white drop-shadow-[0_6px_10px_rgba(0,0,0,0.6)]" strokeWidth={1.6} />
        </div>
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-[499] h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/60" />
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="absolute bottom-4 right-4 z-[500] flex items-center gap-2 rounded-full bg-card px-4 py-3 text-sm font-bold shadow-lg ring-1 ring-white/10"
        >
          {locating ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <LocateFixed className="h-4.5 w-4.5 text-red" />}
          Mening joylashuvim
        </button>
      </div>

      <div className="pb-safe space-y-2 px-4 pt-3">
        {locateError && <p className="text-xs font-medium text-red">{locateError}</p>}
        <p className="text-center text-[11px] text-muted">
          {center.lat.toFixed(5)}, {center.lng.toFixed(5)}
        </p>
        <button
          type="button"
          onClick={() => {
            haptic.success();
            onConfirm({ lat: Math.round(center.lat * 1e6) / 1e6, lng: Math.round(center.lng * 1e6) / 1e6 });
          }}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-red font-bold text-white shadow-[0_10px_30px_-10px_rgba(255,38,61,0.8)]"
        >
          <Check className="h-5 w-5" strokeWidth={2.6} />
          Shu joyni tanlash
        </button>
      </div>
    </div>
  );
}
