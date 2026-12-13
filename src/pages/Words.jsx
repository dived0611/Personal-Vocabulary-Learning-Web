import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, PlusCircle, Download, Trash2, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import WordCard from '../components/WordCard';
import EmptyState from '../components/EmptyState';
import { exportToPDF } from '../utils/exportPDF';
import { exportToExcel } from '../utils/exportExcel';
import { BookMarked } from 'lucide-react';

const TOPIC_ORDER = [
  'Academic', 'Academic Verbs', 'Academic Nouns', 'Adjectives', 'Adverbs', 'Collocations',
  'Environment', 'Technology', 'Health', 'Economy', 'Education', 'Society', 'Government',
  'Task 1', 'High-Scoring',
];
const PARTS_OF_SPEECH = ['noun', 'verb', 'adjective', 'adverb', 'preposition', 'conjunction', 'pronoun', 'interjection', 'other'];
const DIFFICULTIES = ['easy', 'medium', 'hard'];
const STATUSES = ['learning', 'learned'];
const SORT_OPTIONS = [
  { value: 'dateAdded_desc', label: 'Newest first' },
  { value: 'dateAdded_asc', label: 'Oldest first' },
  { value: 'word_asc', label: 'A → Z' },
  { value: 'word_desc', label: 'Z → A' },
  { value: 'difficulty_asc', label: 'Easy → Hard' },
  { value: 'nextReview_asc', label: 'Due soonest' },
];

export default function Words() {
  const { words, deleteWord } = useStore();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ pos: '', difficulty: '', status: '', topic: '' });
  const [sort, setSort] = useState('dateAdded_desc');
  const [showFilters, setShowFilters] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [exportOpen, setExportOpen] = useState(false);

  const setFilter = (key, val) =>
    setFilters((prev) => ({ ...prev, [key]: prev[key] === val ? '' : val }));

  const filtered = useMemo(() => {
    let result = words;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (w) =>
          w.word?.toLowerCase().includes(q) ||
          w.definition?.toLowerCase().includes(q) ||
          w.synonyms?.some((s) => s.toLowerCase().includes(q)) ||
          w.translation?.toLowerCase().includes(q)
      );
    }
    if (filters.topic) result = result.filter((w) => w.topic === filters.topic);
    if (filters.pos) result = result.filter((w) => w.partOfSpeech === filters.pos);
    if (filters.difficulty) result = result.filter((w) => w.difficulty === filters.difficulty);
    if (filters.status) result = result.filter((w) => w.status === filters.status);

    result = [...result].sort((a, b) => {
      switch (sort) {
        case 'dateAdded_asc': return new Date(a.dateAdded) - new Date(b.dateAdded);
        case 'dateAdded_desc': return new Date(b.dateAdded) - new Date(a.dateAdded);
        case 'word_asc': return a.word.localeCompare(b.word);
        case 'word_desc': return b.word.localeCompare(a.word);
        case 'difficulty_asc': {
          const d = { easy: 0, medium: 1, hard: 2 };
          return (d[a.difficulty] ?? 1) - (d[b.difficulty] ?? 1);
        }
        case 'nextReview_asc':
          return new Date(a.nextReviewDate || 0) - new Date(b.nextReviewDate || 0);
        default: return 0;
      }
    });

    return result;
  }, [words, search, filters, sort]);

  const handleDelete = (id) => {
    if (confirmDelete === id) {
      deleteWord(id);
      setConfirmDelete(null);
    } else {
      setConfirmDelete(id);
      setTimeout(() => setConfirmDelete(null), 3000);
    }
  };

  const availableTopics = useMemo(() => {
    const topicsInWords = new Set(words.map((w) => w.topic).filter(Boolean));
    return TOPIC_ORDER.filter((t) => topicsInWords.has(t));
  }, [words]);

  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">My Words</h1>
          <p className="page-subtitle">{words.length} words total · {filtered.length} shown</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <button
              onClick={() => setExportOpen(!exportOpen)}
              className="btn-secondary"
            >
              <Download size={15} />
              Export
            </button>
            {exportOpen && (
              <div className="absolute right-0 mt-1 w-40 bg-white border border-gray-200 rounded-xl shadow-lg z-10 overflow-hidden animate-slide-up">
                <button
                  onClick={() => { exportToPDF(filtered); setExportOpen(false); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Export as PDF
                </button>
                <button
                  onClick={() => { exportToExcel(filtered); setExportOpen(false); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Export as Excel
                </button>
              </div>
            )}
          </div>
          <Link to="/words/add" className="btn-primary">
            <PlusCircle size={15} />
            Add Word
          </Link>
        </div>
      </div>

      {/* Search + Sort + Filter bar */}
      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search words, definitions, translations…"
            className="input pl-9"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="input w-auto cursor-pointer"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`btn-secondary relative ${activeFiltersCount > 0 ? 'ring-2 ring-primary-500' : ''}`}
        >
          <Filter size={15} />
          Filters
          {activeFiltersCount > 0 && (
            <span className="absolute -top-1.5 -right-1.5 w-4 h-4 text-xs bg-primary-600 text-white rounded-full flex items-center justify-center">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Topic chips */}
      {availableTopics.length > 0 && (
        <div className="flex gap-1.5 flex-wrap mb-3">
          {availableTopics.map((topic) => (
            <button
              key={topic}
              onClick={() => setFilter('topic', topic)}
              className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                filters.topic === topic
                  ? 'bg-primary-600 text-white border-primary-600'
                  : 'bg-white text-gray-500 border-gray-200 hover:border-primary-400 hover:text-primary-600'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      )}

      {/* Filter panel */}
      {showFilters && (
        <div className="card p-4 mb-4 animate-slide-up">
          <div className="grid sm:grid-cols-3 gap-4">
            {/* Part of speech */}
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Part of Speech</p>
              <div className="flex flex-wrap gap-1.5">
                {PARTS_OF_SPEECH.map((pos) => (
                  <button
                    key={pos}
                    onClick={() => setFilter('pos', pos)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                      filters.pos === pos
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {pos}
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty */}
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Difficulty</p>
              <div className="flex gap-1.5">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => setFilter('difficulty', d)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                      filters.difficulty === d
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Status */}
            <div>
              <p className="text-xs font-medium text-gray-500 mb-2 uppercase tracking-wide">Status</p>
              <div className="flex gap-1.5">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilter('status', s)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${
                      filters.status === s
                        ? 'bg-primary-600 text-white border-primary-600'
                        : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {activeFiltersCount > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setFilters({ pos: '', difficulty: '', status: '', topic: '' })}
                className="text-xs text-primary-600 hover:underline font-medium"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Word list */}
      {words.length === 0 ? (
        <EmptyState
          icon={BookMarked}
          title="No words yet"
          description="Start building your vocabulary by adding your first word."
          action={
            <Link to="/words/add" className="btn-primary">
              <PlusCircle size={15} />
              Add your first word
            </Link>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No matching words"
          description="Try adjusting your search or filters."
          action={
            <button
              onClick={() => { setSearch(''); setFilters({ pos: '', difficulty: '', status: '', topic: '' }); }}
              className="btn-secondary"
            >
              Clear search
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((word) => (
            <WordCard
              key={word.id}
              word={word}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation toast */}
      {confirmDelete && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-slide-up z-50">
          <span>Click delete again to confirm</span>
          <button
            onClick={() => setConfirmDelete(null)}
            className="text-gray-400 hover:text-white"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
