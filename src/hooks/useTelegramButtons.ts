import { useEffect, useRef } from 'react';
import { getWebApp, haptic } from '../lib/telegram';

/** Shows Telegram's native BackButton while mounted (no-op in the browser). */
export function useTelegramBackButton(enabled: boolean, onBack: () => void) {
  const cb = useRef(onBack);
  cb.current = onBack;
  useEffect(() => {
    const wa = getWebApp();
    if (!wa || !wa.isVersionAtLeast('6.1')) return;
    if (!enabled) {
      wa.BackButton.hide();
      return;
    }
    const handler = () => {
      haptic.tap();
      cb.current();
    };
    wa.BackButton.onClick(handler);
    wa.BackButton.show();
    return () => {
      wa.BackButton.offClick(handler);
      wa.BackButton.hide();
    };
  }, [enabled]);
}

interface MainButtonOptions {
  text: string;
  visible: boolean;
  enabled?: boolean;
  loading?: boolean;
  onClick: () => void;
}

/**
 * Drives Telegram's native MainButton. Returns true when the native button is in use,
 * so pages can hide their in-page button and avoid showing two.
 */
export function useTelegramMainButton({ text, visible, enabled = true, loading = false, onClick }: MainButtonOptions) {
  const wa = getWebApp();
  const native = !!wa;
  const cb = useRef(onClick);
  cb.current = onClick;

  useEffect(() => {
    if (!wa) return;
    const handler = () => cb.current();
    wa.MainButton.onClick(handler);
    return () => {
      wa.MainButton.offClick(handler);
      wa.MainButton.hide();
    };
  }, [wa]);

  useEffect(() => {
    if (!wa) return;
    const mb = wa.MainButton;
    mb.setParams({
      text,
      color: enabled ? '#FF263D' : '#3A3C46',
      text_color: '#FFFFFF',
      is_active: enabled && !loading,
      is_visible: visible,
    });
    if (loading) mb.showProgress(false);
    else mb.hideProgress();
  }, [wa, text, visible, enabled, loading]);

  return native;
}
