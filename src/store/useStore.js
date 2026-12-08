import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { calculateNextReview, getInitialWordState } from '../utils/spacedRepetition';
import { supabase } from '../lib/supabase';

// ── Supabase helpers ──────────────────────────────────────────────────────────

async function sbUpsertWord(word, userId) {
  if (!supabase) return;
  await supabase.from('words').upsert({ id: word.id, user_id: userId, data: word, updated_at: new Date().toISOString() });
}

async function sbDeleteWord(id) {
  if (!supabase) return;
  await supabase.from('words').delete().eq('id', id);
}

async function sbUpsertEntry(entry, userId) {
  if (!supabase) return;
  await supabase.from('practice_entries').upsert({ id: entry.id, user_id: userId, data: entry });
}

async function sbDeleteEntry(id) {
  if (!supabase) return;
  await supabase.from('practice_entries').delete().eq('id', id);
}

// ── Store ─────────────────────────────────────────────────────────────────────

export const useStore = create(
  persist(
    (set, get) => ({
      words: [],
      practiceEntries: [],
      user: null,
      syncing: false,

      // ── Auth ───────────────────────────────────────────────────────────────

      initAuth: () => {
        if (!supabase) return;
        supabase.auth.getSession().then(({ data: { session } }) => {
          if (session?.user) {
            set({ user: session.user });
            get()._loadFromSupabase(session.user.id);
          }
        });
        supabase.auth.onAuthStateChange((event, session) => {
          if (event === 'SIGNED_IN' && session?.user) {
            set({ user: session.user });
            get()._loadFromSupabase(session.user.id);
          } else if (event === 'SIGNED_OUT') {
            set({ user: null });
          }
        });
      },

      signIn: async (email, password) => {
        if (!supabase) return { error: { message: 'Supabase not configured.' } };
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error };
      },

      signUp: async (email, password) => {
        if (!supabase) return { error: { message: 'Supabase not configured.' } };
        const { error } = await supabase.auth.signUp({ email, password });
        return { error };
      },

      signOut: async () => {
        if (!supabase) return;
        await supabase.auth.signOut();
        set({ user: null });
      },

      // ── Supabase sync (internal) ───────────────────────────────────────────

      _loadFromSupabase: async (userId) => {
        if (!supabase) return;
        set({ syncing: true });

        const [{ data: remoteWords }, { data: remoteEntries }] = await Promise.all([
          supabase.from('words').select('data').eq('user_id', userId),
          supabase.from('practice_entries').select('data').eq('user_id', userId),
        ]);

        const localWords = get().words;

        if (remoteWords) {
          const remote = remoteWords.map((r) => r.data);
          // Merge: remote wins on conflict (by id), keep local-only words
          const remoteIds = new Set(remote.map((w) => w.id));
          const localOnly = localWords.filter((w) => !remoteIds.has(w.id));
          const merged = [...remote, ...localOnly];

          // Push local-only words up to Supabase
          localOnly.forEach((w) => sbUpsertWord(w, userId));

          set({ words: merged });
        }

        if (remoteEntries) {
          const entries = remoteEntries.map((r) => r.data);
          const localEntries = get().practiceEntries;
          const remoteIds = new Set(entries.map((e) => e.id));
          const localOnly = localEntries.filter((e) => !remoteIds.has(e.id));
          localOnly.forEach((e) => sbUpsertEntry(e, userId));
          set({ practiceEntries: [...entries, ...localOnly].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
        }

        set({ syncing: false });
      },

      // ── Word CRUD ──────────────────────────────────────────────────────────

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
        const { user } = get();
        if (user) sbUpsertWord(word, user.id);
        return word.id;
      },

      updateWord: (id, updates) => {
        set((state) => ({
          words: state.words.map((w) => (w.id === id ? { ...w, ...updates } : w)),
        }));
        const { user, words } = get();
        if (user) {
          const updated = words.find((w) => w.id === id);
          if (updated) sbUpsertWord(updated, user.id);
        }
      },

      deleteWord: (id) => {
        set((state) => ({ words: state.words.filter((w) => w.id !== id) }));
        const { user } = get();
        if (user) sbDeleteWord(id);
      },

      reviewWord: (id, quality) => {
        const word = get().words.find((w) => w.id === id);
        if (!word) return;
        const result = calculateNextReview(word, quality);
        const updated = { ...word, ...result, lastReviewDate: new Date().toISOString() };
        set((state) => ({
          words: state.words.map((w) => (w.id === id ? updated : w)),
        }));
        const { user } = get();
        if (user) sbUpsertWord(updated, user.id);
      },

      toggleStatus: (id) => {
        set((state) => ({
          words: state.words.map((w) =>
            w.id === id ? { ...w, status: w.status === 'learned' ? 'learning' : 'learned' } : w
          ),
        }));
        const { user, words } = get();
        if (user) {
          const updated = words.find((w) => w.id === id);
          if (updated) sbUpsertWord(updated, user.id);
        }
      },

      importWords: (newWords) => {
        const withIds = newWords.map((w) => ({
          ...w,
          id: w.id || crypto.randomUUID(),
          synonyms: Array.isArray(w.synonyms) ? w.synonyms : (w.synonyms ? w.synonyms.split(',').map((s) => s.trim()) : []),
          antonyms: Array.isArray(w.antonyms) ? w.antonyms : (w.antonyms ? w.antonyms.split(',').map((s) => s.trim()) : []),
          wordFamily: Array.isArray(w.wordFamily) ? w.wordFamily : [],
          status: w.status || 'learning',
          dateAdded: w.dateAdded || new Date().toISOString(),
          ...(!w.nextReviewDate ? getInitialWordState() : {}),
        }));
        const toAdd = withIds.filter((nw) => !get().words.find((ew) => ew.id === nw.id));
        set((state) => ({ words: [...state.words, ...toAdd] }));
        const { user } = get();
        if (user) toAdd.forEach((w) => sbUpsertWord(w, user.id));
      },

      // ── Writing practice ───────────────────────────────────────────────────

      savePracticeEntry: ({ content, wordIds }) => {
        const entry = {
          id: crypto.randomUUID(),
          content,
          wordIds: wordIds || [],
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ practiceEntries: [entry, ...state.practiceEntries] }));
        const { user } = get();
        if (user) sbUpsertEntry(entry, user.id);
        return entry.id;
      },

      deletePracticeEntry: (id) => {
        set((state) => ({ practiceEntries: state.practiceEntries.filter((e) => e.id !== id) }));
        const { user } = get();
        if (user) sbDeleteEntry(id);
      },
    }),
    {
      name: 'lexara-storage',
      version: 1,
      // Don't persist user — re-check auth on every load
      partialize: (state) => ({
        words: state.words,
        practiceEntries: state.practiceEntries,
      }),
    }
  )
);
