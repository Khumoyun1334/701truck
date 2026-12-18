import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { getTelegramUser } from '../lib/telegram';

interface ProfileState {
  fullName: string;
  phone: string;
  /** Delivery address details (house, entrance, floor…). */
  address: string;
  setProfile: (p: { fullName?: string; phone?: string; address?: string }) => void;
  reset: () => void;
}

/** Demo customer profile kept on this device only. */
export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      fullName: '',
      phone: '',
      address: '',
      setProfile: (p) => set((s) => ({ ...s, ...p })),
      reset: () => set({ fullName: '', phone: '', address: '' }),
    }),
    { name: '701truck:profile', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

/** Fills the name from Telegram (via the SDK only) the first time the app opens inside Telegram. */
export function seedProfileFromTelegram() {
  const tgUser = getTelegramUser();
  const { fullName, setProfile } = useProfileStore.getState();
  if (tgUser && !fullName) {
    setProfile({ fullName: [tgUser.first_name, tgUser.last_name].filter(Boolean).join(' ') });
  }
}

export function useDisplayFirstName() {
  const fullName = useProfileStore((s) => s.fullName);
  const tg = getTelegramUser();
  return (fullName.split(' ')[0] || tg?.first_name || '').trim();
}
