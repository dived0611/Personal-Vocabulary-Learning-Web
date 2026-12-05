import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ChevronLeft, Save, Loader } from 'lucide-react';
import { useStore } from '../store/useStore';
import TagInput from '../components/TagInput';

const PARTS_OF_SPEECH = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'pronoun', 'interjection', 'other'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const SOURCES = ['book', 'article', 'movie', 'TV show', 'podcast', 'conversation', 'song', 'website', 'other'];

const emptyForm = {
  word: '',
  definition: '',
  synonyms: [],
  antonyms: [],
  exampleSentence: '',
  partOfSpeech: '',
  wordFamily: [],
  difficulty: 'medium',
  translation: '',
  translationLanguage: 'arabic',
  source: '',
  notes: '',
};

export default function WordForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { words, addWord, updateWord } = useStore();
  const isEdit = Boolean(id);
  const existing = words.find((w) => w.id === id);

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit && existing) {
      setForm({
        word: existing.word || '',
        definition: existing.definition || '',
        synonyms: existing.synonyms || [],
        antonyms: existing.antonyms || [],
        exampleSentence: existing.exampleSentence || '',
        partOfSpeech: existing.partOfSpeech || '',
        wordFamily: existing.wordFamily || [],
        difficulty: existing.difficulty || 'medium',
        translation: existing.translation || '',
        translationLanguage: existing.translationLanguage || 'arabic',
        source: existing.source || '',
        notes: existing.notes || '',
      });
    }
  }, [id, existing, isEdit]);

  const set = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.word.trim()) errs.word = 'Word is required';
    if (!form.definition.trim()) errs.definition = 'Definition is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setSaving(true);
    await new Promise((r) => setTimeout(r, 300)); // small UX delay

    if (isEdit) {
      updateWord(id, form);
      navigate(`/words/${id}`);
    } else {
      const newId = addWord(form);
      navigate('/words');
    }
    setSaving(false);
  };

  return (
    <div className="animate-fade-in max-w-2xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Link to={isEdit ? `/words/${id}` : '/words'} className="btn-ghost mb-2 -ml-2">
            <ChevronLeft size={16} />
            {isEdit ? 'Back to word' : 'Back to words'}
          </Link>
          <h1 className="page-title">{isEdit ? `Edit "${existing?.word}"` : 'Add New Word'}</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core */}
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Core Information</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Word <span className="text-red-500">*</span></label>
              <input
                type="text"
                value={form.word}
                onChange={(e) => set('word', e.target.value)}
                className={`input ${errors.word ? 'border-red-400 ring-1 ring-red-400' : ''}`}
                placeholder="e.g. ephemeral"
                autoFocus
              />
              {errors.word && <p className="text-xs text-red-500 mt-1">{errors.word}</p>}
            </div>

            <div>
              <label className="label">Part of Speech</label>
              <select
                value={form.partOfSpeech}
                onChange={(e) => set('partOfSpeech', e.target.value)}
                className="input cursor-pointer"
              >
                <option value="">Select…</option>
                {PARTS_OF_SPEECH.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label">Definition <span className="text-red-500">*</span></label>
            <textarea
              value={form.definition}
              onChange={(e) => set('definition', e.target.value)}
              className={`input resize-none ${errors.definition ? 'border-red-400 ring-1 ring-red-400' : ''}`}
              rows={3}
              placeholder="Clear definition in English…"
            />
            {errors.definition && <p className="text-xs text-red-500 mt-1">{errors.definition}</p>}
          </div>

          <div>
            <label className="label">Example Sentence</label>
            <textarea
              value={form.exampleSentence}
              onChange={(e) => set('exampleSentence', e.target.value)}
              className="input resize-none"
              rows={2}
              placeholder="Write your own example sentence…"
            />
          </div>

          <div>
            <label className="label">Difficulty</label>
            <div className="flex gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => set('difficulty', d)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                    form.difficulty === d
                      ? d === 'easy' ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                        : d === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-300'
                        : 'bg-red-50 text-red-700 border-red-300'
                      : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Vocabulary depth */}
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Vocabulary Depth</h2>

          <div>
            <label className="label">Synonyms</label>
            <TagInput
              value={form.synonyms}
              onChange={(v) => set('synonyms', v)}
              placeholder="Type a synonym and press Enter…"
            />
          </div>

          <div>
            <label className="label">Antonyms</label>
            <TagInput
              value={form.antonyms}
              onChange={(v) => set('antonyms', v)}
              placeholder="Type an antonym and press Enter…"
            />
          </div>

          <div>
            <label className="label">Word Family</label>
            <TagInput
              value={form.wordFamily}
              onChange={(v) => set('wordFamily', v)}
              placeholder="e.g. decide, decision, decisive…"
            />
          </div>
        </div>

        {/* Context */}
        <div className="card p-5 space-y-4">
          <h2 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">Context & Translation</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Translation</label>
              <input
                type="text"
                value={form.translation}
                onChange={(e) => set('translation', e.target.value)}
                className="input"
                placeholder="Translation in Arabic or French…"
                dir={form.translationLanguage === 'arabic' ? 'rtl' : 'ltr'}
              />
            </div>
            <div>
              <label className="label">Translation Language</label>
              <select
                value={form.translationLanguage}
                onChange={(e) => set('translationLanguage', e.target.value)}
                className="input cursor-pointer"
              >
                <option value="arabic">Arabic (العربية)</option>
                <option value="french">French (Français)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="label">Where I First Saw It</label>
            <div className="flex gap-2">
              <select
                value={SOURCES.includes(form.source) ? form.source : 'other'}
                onChange={(e) => set('source', e.target.value === 'other' ? '' : e.target.value)}
                className="input w-40 cursor-pointer flex-shrink-0"
              >
                <option value="">Select…</option>
                {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <input
                type="text"
                value={form.source}
                onChange={(e) => set('source', e.target.value)}
                className="input flex-1"
                placeholder="Book title, movie name, article…"
              />
            </div>
          </div>

          <div>
            <label className="label">Notes</label>
            <textarea
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              className="input resize-none"
              rows={3}
              placeholder="Any extra context, memory tricks, usage notes…"
            />
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pb-4">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? (
              <><Loader size={15} className="animate-spin" /> Saving…</>
            ) : (
              <><Save size={15} /> {isEdit ? 'Save Changes' : 'Add Word'}</>
            )}
          </button>
          <Link to={isEdit ? `/words/${id}` : '/words'} className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
