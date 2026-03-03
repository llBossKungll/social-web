import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Language = 'en' | 'th';

interface ConfigState {
    language: Language;
    setLanguage: (lang: Language) => void;
}

export const useConfigStore = create<ConfigState>()(
    persist(
        (set) => ({
            language: 'en',
            setLanguage: (language) => set({ language }),
        }),
        {
            name: 'config-storage',
        }
    )
);
