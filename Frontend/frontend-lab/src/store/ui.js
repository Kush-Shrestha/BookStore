import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// UI-only state. Server data (users) stays in TanStack Query, never copied in here.
export const useUiStore = create(
  persist(
    (set) => ({
      view: 'grid', // 'grid' | 'list'
      setView: (view) => set({ view }),
    }),
    { name: 'ui-store', partialize: (s) => ({ view: s.view }) }, // persist only the view
  ),
);