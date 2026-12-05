import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { calculateNextReview, getInitialWordState } from '../utils/spacedRepetition';

export const useStore = create(
  persist(
    (set, get) => ({
      words: [],

      addWord: (wordData) => {
        const word = {
          id: crypto.randomUUID(),
          ...wordData,
          synonyms: wordData.synonyms || [],
          antonyms: wordData.antonyms || [],
          wordFamily: wordData.wordFamily || [],
          dateAdded: new Date().toISOString(),
          status: 'learning',
          ...getInitialWordState(),
        };
        set((state) => ({ words: [...state.words, word] }));
        return word.id;
      },

      updateWord: (id, updates) => {
        set((state) => ({
          words: state.words.map((w) =>
            w.id === id ? { ...w, ...updates } : w
          ),
        }));
      },

      deleteWord: (id) => {
        set((state) => ({ words: state.words.filter((w) => w.id !== id) }));
      },

      reviewWord: (id, quality) => {
        const word = get().words.find((w) => w.id === id);
        if (!word) return;
        const result = calculateNextReview(word, quality);
        set((state) => ({
          words: state.words.map((w) =>
            w.id === id
              ? { ...w, ...result, lastReviewDate: new Date().toISOString() }
              : w
          ),
        }));
      },

      toggleStatus: (id) => {
        set((state) => ({
          words: state.words.map((w) =>
            w.id === id
              ? { ...w, status: w.status === 'learned' ? 'learning' : 'learned' }
              : w
          ),
        }));
      },

      importWords: (newWords) => {
        const withIds = newWords.map((w) => ({
          ...w,
          id: w.id || crypto.randomUUID(),
          synonyms: Array.isArray(w.synonyms) ? w.synonyms : (w.synonyms ? w.synonyms.split(',').map(s => s.trim()) : []),
          antonyms: Array.isArray(w.antonyms) ? w.antonyms : (w.antonyms ? w.antonyms.split(',').map(s => s.trim()) : []),
          wordFamily: Array.isArray(w.wordFamily) ? w.wordFamily : [],
          status: w.status || 'learning',
          dateAdded: w.dateAdded || new Date().toISOString(),
          ...(!w.nextReviewDate ? getInitialWordState() : {}),
        }));
        set((state) => ({
          words: [...state.words, ...withIds.filter(nw => !state.words.find(ew => ew.id === nw.id))],
        }));
      },
    }),
    {
      name: 'lexara-storage',
      version: 1,
    }
  )
);
