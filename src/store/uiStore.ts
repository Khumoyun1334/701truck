import { create } from 'zustand';

const INTRO_KEY = '701truck:intro-seen';

interface UiState {
  introDone: boolean;
  finishIntro: () => void;
  toast: { id: number; text: string } | null;
  showToast: (text: string) => void;
}

export const useUiStore = create<UiState>()((set) => ({
  // The cinematic intro plays once per session.
  introDone: sessionStorage.getItem(INTRO_KEY) === '1',
  finishIntro: () => {
    sessionStorage.setItem(INTRO_KEY, '1');
    set({ introDone: true });
  },
  toast: null,
  showToast: (text) => {
    const id = Date.now();
    set({ toast: { id, text } });
    setTimeout(() => set((s) => (s.toast?.id === id ? { toast: null } : s)), 2200);
  },
}));
