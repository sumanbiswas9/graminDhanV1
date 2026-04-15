import { create } from 'zustand';

interface FeatureStore {
  niraksharMode: boolean;
  voiceMode: boolean;
  toggleNiraksharMode: () => void;
  toggleVoiceMode: () => void;
}

export const useFeatureStore = create<FeatureStore>((set) => ({
  niraksharMode: false,
  voiceMode: true,

  toggleNiraksharMode: () => set((state) => ({ niraksharMode: !state.niraksharMode })),
  toggleVoiceMode: () => set((state) => ({ voiceMode: !state.voiceMode }))
}));
