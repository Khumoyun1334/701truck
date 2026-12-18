/**
 * Thin, typed wrapper around the official Telegram WebApp SDK (window.Telegram.WebApp),
 * loaded by <script src="https://telegram.org/js/telegram-web-app.js"> in index.html.
 *
 * Every call is guarded, so the app runs unchanged in a normal browser ("browser preview mode").
 */

export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  photo_url?: string;
}

interface Inset {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

interface BottomButton {
  setText(text: string): BottomButton;
  show(): BottomButton;
  hide(): BottomButton;
  enable(): BottomButton;
  disable(): BottomButton;
  showProgress(leaveActive?: boolean): BottomButton;
  hideProgress(): BottomButton;
  setParams(p: { text?: string; color?: string; text_color?: string; is_active?: boolean; is_visible?: boolean; has_shine_effect?: boolean }): BottomButton;
  onClick(cb: () => void): BottomButton;
  offClick(cb: () => void): BottomButton;
}

interface TelegramWebApp {
  initData: string;
  initDataUnsafe: { user?: TelegramUser };
  platform: string;
  version: string;
  colorScheme: 'light' | 'dark';
  viewportHeight: number;
  viewportStableHeight: number;
  safeAreaInset?: Inset;
  contentSafeAreaInset?: Inset;
  isVersionAtLeast(v: string): boolean;
  ready(): void;
  expand(): void;
  close(): void;
  setHeaderColor(c: string): void;
  setBackgroundColor(c: string): void;
  setBottomBarColor?(c: string): void;
  disableVerticalSwipes?(): void;
  showConfirm?(message: string, cb: (ok: boolean) => void): void;
  enableClosingConfirmation?(): void;
  onEvent(e: string, cb: () => void): void;
  offEvent(e: string, cb: () => void): void;
  BackButton: { show(): void; hide(): void; onClick(cb: () => void): void; offClick(cb: () => void): void };
  MainButton: BottomButton;
  LocationManager?: {
    isInited: boolean;
    isLocationAvailable: boolean;
    isAccessRequested: boolean;
    isAccessGranted: boolean;
    init(cb?: () => void): void;
    getLocation(cb: (data: { latitude: number; longitude: number } | null) => void): void;
    openSettings(): void;
  };
  HapticFeedback?: {
    impactOccurred(s: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft'): void;
    notificationOccurred(t: 'error' | 'success' | 'warning'): void;
    selectionChanged(): void;
  };
}

declare global {
  interface Window {
    Telegram?: { WebApp?: TelegramWebApp };
  }
}

const BRAND_BG = '#08090D';

export function getWebApp(): TelegramWebApp | null {
  const wa = window.Telegram?.WebApp;
  // The SDK script also defines WebApp in a normal browser; initData is only non-empty inside Telegram.
  if (!wa || !wa.initData) return null;
  return wa;
}

export const isTelegram = () => getWebApp() !== null;

export const supports = (version: string) => {
  const wa = getWebApp();
  return !!wa && wa.isVersionAtLeast(version);
};

/** Customer data is read only from the SDK. Note: initDataUnsafe is NOT verified — a backend must validate initData. */
export const getTelegramUser = (): TelegramUser | null => getWebApp()?.initDataUnsafe.user ?? null;

function applyViewportVars(wa: TelegramWebApp) {
  const root = document.documentElement.style;
  if (wa.viewportStableHeight) root.setProperty('--app-height', `${wa.viewportStableHeight}px`);
  const sa = wa.safeAreaInset ?? {};
  const csa = wa.contentSafeAreaInset ?? {};
  root.setProperty('--safe-top', `${(sa.top ?? 0) + (csa.top ?? 0)}px`);
  root.setProperty('--safe-bottom', `${(sa.bottom ?? 0) + (csa.bottom ?? 0)}px`);
}

/** Call once at startup. */
export function initTelegram() {
  const wa = getWebApp();
  document.documentElement.dataset.platform = wa ? 'telegram' : 'browser';
  if (!wa) return;

  wa.ready();
  wa.expand();
  try {
    // The brand is always dark; paint Telegram's chrome to match instead of following the user theme.
    if (wa.isVersionAtLeast('6.1')) {
      wa.setHeaderColor(BRAND_BG);
      wa.setBackgroundColor(BRAND_BG);
    }
    if (wa.isVersionAtLeast('7.10')) wa.setBottomBarColor?.(BRAND_BG);
    if (wa.isVersionAtLeast('7.7')) wa.disableVerticalSwipes?.();
  } catch {
    /* older clients */
  }

  applyViewportVars(wa);
  const update = () => applyViewportVars(wa);
  wa.onEvent('viewportChanged', update);
  wa.onEvent('safeAreaChanged', update);
  wa.onEvent('contentSafeAreaChanged', update);
}

export const haptic = {
  tap() {
    getWebApp()?.HapticFeedback?.impactOccurred('light');
  },
  impact(style: 'light' | 'medium' | 'heavy' = 'medium') {
    getWebApp()?.HapticFeedback?.impactOccurred(style);
  },
  select() {
    getWebApp()?.HapticFeedback?.selectionChanged();
  },
  success() {
    getWebApp()?.HapticFeedback?.notificationOccurred('success');
  },
  error() {
    getWebApp()?.HapticFeedback?.notificationOccurred('error');
  },
};

/** Native Telegram confirm dialog when available, browser confirm otherwise. */
export function confirmAction(message: string): Promise<boolean> {
  const wa = getWebApp();
  if (wa?.showConfirm && wa.isVersionAtLeast('6.2')) {
    return new Promise((resolve) => wa.showConfirm!(message, resolve));
  }
  return Promise.resolve(window.confirm(message));
}

/**
 * Device location: Telegram LocationManager inside Telegram (Bot API 8.0+), browser geolocation otherwise.
 * Resolves null when the user refuses or location is unavailable.
 */
export function getDeviceLocation(): Promise<{ lat: number; lng: number } | null> {
  const lm = getWebApp()?.LocationManager;
  const browser = () =>
    new Promise<{ lat: number; lng: number } | null>((resolve) => {
      if (!navigator.geolocation) return resolve(null);
      navigator.geolocation.getCurrentPosition(
        (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
      );
    });
  if (!lm) return browser();
  return new Promise((resolve) => {
    const read = () => {
      if (!lm.isLocationAvailable) return browser().then(resolve);
      lm.getLocation((d) => resolve(d ? { lat: d.latitude, lng: d.longitude } : null));
    };
    if (lm.isInited) read();
    else lm.init(read);
  });
}
