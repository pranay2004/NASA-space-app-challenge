import { create } from 'zustand';

interface UniverseState {
  showLabels: boolean;
  isPlaying: boolean;
  toggleLabels: () => void;
  toggleIsPlaying: () => void;
  setPlaying: (isPlaying: boolean) => void;
}

export const useUniverseStore = create<UniverseState>((set) => ({
  showLabels: true,
  isPlaying: true,
  toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),
  toggleIsPlaying: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setPlaying: (isPlaying: boolean) => set({ isPlaying }),
}));