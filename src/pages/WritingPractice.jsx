import { useState, useMemo } from 'react';
import { PenLine, Trash2, Tag, X, BookOpen, Lightbulb } from 'lucide-react';
import { useStore } from '../store/useStore';
import EmptyState from '../components/EmptyState';
import { format } from 'date-fns';

function WordChip({ word, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
        selected
          ? 'bg-primary-600 text-white border-primary-600'
          : 'bg-white text-gray-600 border-gray-200 hover:border-primary-400 hover:text-primary-700'
      }`}
    >
      {word.word}
    </button>
  );
}

function HighlightedText({ text, words }) {
  if (!words.length) return <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{text}</p>;

  const wordSet = new Set(words.map((w) => w.word.toLowerCase()));
  const tokens = text.split(/(\s+)/);

  return (
    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
      {tokens.map((token, i) => {
        const clean = token.replace(/[.,!?;:'"()\[\]]/g, '').toLowerCase();
        if (wordSet.has(clean)) {
          return (
            <mark key={i} className="bg-primary-100 text-primary-800 rounded px-0.5 font-medium">
              {token}
            </mark>
          );
        }
        return token;
      })}
    </p>
  );
}

export default function WritingPractice() {
  const { words, practiceEntries, savePracticeEntry, deletePracticeEntry } = useStore();
  const [content, setContent] = useState('');
  const [selectedWordIds, setSelectedWordIds] = useState([]);
  const [wordSearch, setWordSearch] = useState('');
  const [showPicker, setShowPicker] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filteredWords = useMemo(() => {
    const q = wordSearch.toLowerCase();
    return words
      .filter((w) => !q || w.word.toLowerCase().includes(q))
      .sort((a, b) => a.word.localeCompare(b.word));
  }, [words, wordSearch]);

  const selectedWords = useMemo(
    () => words.filter((w) => selectedWordIds.includes(w.id)),
    [words, selectedWordIds]
  );

  const toggleWord = (id) => {
    setSelectedWordIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    if (!content.trim()) return;
    savePracticeEntry({ content: content.trim(), wordIds: selectedWordIds });
    setContent('');
    setSelectedWordIds([]);
    setWordSearch('');
    setShowPicker(false);
  };

  const handleDelete = (id) => {
    if (confirmDelete === id) {
      deletePracticeEntry(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  // Auto-detect which vocabulary words appear in the textarea
  const autoDetectedIds = useMemo(() => {
    if (!content.trim()) return [];
    const lower = content.toLowerCase();
    return words
      .filter((w) => {
        const wl = w.word.toLowerCase();
        const regex = new RegExp(`\\b${wl}\\b`);
        return regex.test(lower);
      })
      .map((w) => w.id);
  }, [content, words]);

  // Merge auto-detected with manually selected
  const effectiveWordIds = [...new Set([...selectedWordIds, ...autoDetectedIds])];
  const effectiveWords = words.filter((w) => effectiveWordIds.includes(w.id));

  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="page-title">Writing Practice</h1>
        <p className="page-subtitle">
          Write sentences or paragraphs using your vocabulary. Words are detected automatically.
        </p>
      </div>

      {/* Compose area */}
      <div className="card p-5 mb-6">
        {/* Textarea */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a sentence, paragraph, or short essay using your vocabulary words…"
          rows={5}
          className="w-full text-sm text-gray-800 placeholder-gray-400 resize-none focus:outline-none leading-relaxed"
        />

        {/* Auto-detected words */}
        {effectiveWords.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-gray-100">
            <span className="text-xs text-gray-400 self-center">Words used:</span>
            {effectiveWords.map((w) => (
              <span key={w.id} className="px-2 py-0.5 bg-primary-50 text-primary-700 border border-primary-200 rounded-lg text-xs font-medium">
                {w.word}
              </span>
            ))}
          </div>
        )}

        {/* Word picker toggle */}
        {showPicker && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-gray-500">Tag additional words</p>
              <button onClick={() => setShowPicker(false)} className="text-gray-400 hover:text-gray-600">
                <X size={14} />
              </button>
            </div>
            <input
              type="text"
              value={wordSearch}
              onChange={(e) => setWordSearch(e.target.value)}
              placeholder="Search words…"
              className="input text-xs py-1.5 mb-2"
            />
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
              {filteredWords.map((w) => (
                <WordChip
                  key={w.id}
                  word={w}
                  selected={selectedWordIds.includes(w.id)}
                  onClick={() => toggleWord(w.id)}
                />
              ))}
              {filteredWords.length === 0 && (
                <p className="text-xs text-gray-400">No words match.</p>
              )}
            </div>
          </div>
        )}

        {/* Footer row */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400">{wordCount} word{wordCount !== 1 ? 's' : ''}</span>
            <button
              type="button"
              onClick={() => setShowPicker(!showPicker)}
              className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                showPicker ? 'text-primary-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Tag size={13} />
              Tag words
            </button>
          </div>
          <div className="flex gap-2">
            {content.trim() && (
              <button
                onClick={() => { setContent(''); setSelectedWordIds([]); }}
                className="btn-ghost text-xs py-1.5"
              >
                Clear
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={!content.trim()}
              className="btn-primary text-xs py-1.5 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <PenLine size={13} />
              Save entry
            </button>
          </div>
        </div>
      </div>

      {/* Tip */}
      {words.length === 0 && (
        <div className="flex items-start gap-2.5 p-4 bg-amber-50 border border-amber-200 rounded-xl mb-6 text-sm text-amber-800">
          <Lightbulb size={15} className="shrink-0 mt-0.5 text-amber-600" />
          Add words to your vocabulary first, then come back here to practise using them in writing.
        </div>
      )}

      {/* Past entries */}
      <div>
        <h2 className="section-title mb-4">
          Past entries
          {practiceEntries.length > 0 && (
            <span className="ml-2 text-xs font-normal text-gray-400">({practiceEntries.length})</span>
          )}
        </h2>

        {practiceEntries.length === 0 ? (
          <EmptyState
            icon={PenLine}
            title="No entries yet"
            description="Your writing practice entries will appear here."
          />
        ) : (
          <div className="space-y-3">
            {practiceEntries.map((entry) => {
              const usedWords = words.filter((w) => entry.wordIds?.includes(w.id));
              return (
                <div key={entry.id} className="card p-4 group">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <HighlightedText text={entry.content} words={usedWords} />

                      {usedWords.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2.5">
                          {usedWords.map((w) => (
                            <span key={w.id} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                              {w.word}
                            </span>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-gray-400 mt-2">
                        {format(new Date(entry.createdAt), 'MMM d, yyyy · h:mm a')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className={`shrink-0 p-1.5 rounded-lg transition-colors ${
                        confirmDelete === entry.id
                          ? 'bg-red-100 text-red-600'
                          : 'text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100'
                      }`}
                      title={confirmDelete === entry.id ? 'Click again to confirm' : 'Delete entry'}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
