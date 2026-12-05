import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, ChevronLeft, ChevronRight, Layers, Settings2, Eye } from 'lucide-react';
import { useStore } from '../store/useStore';
import { isDue } from '../utils/spacedRepetition';
import EmptyState from '../components/EmptyState';

const RATING_BUTTONS = [
  { quality: 0, label: 'Blackout', color: 'bg-red-100 text-red-700 hover:bg-red-200 border-red-200', desc: 'Complete blank' },
  { quality: 2, label: 'Hard', color: 'bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200', desc: 'Wrong but familiar' },
  { quality: 3, label: 'Good', color: 'bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200', desc: 'Correct with effort' },
  { quality: 4, label: 'Easy', color: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200', desc: 'Correct, little effort' },
  { quality: 5, label: 'Perfect', color: 'bg-primary-100 text-primary-700 hover:bg-primary-200 border-primary-200', desc: 'Instant recall' },
];

export default function Flashcards() {
  const { words, reviewWord } = useStore();
  const [mode, setMode] = useState('due'); // 'due' | 'all' | 'hard'
  const [front, setFront] = useState('word'); // 'word' | 'definition'
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionResults, setSessionResults] = useState([]);
  const [done, setDone] = useState(false);
  const [started, setStarted] = useState(false);

  const deck = useMemo(() => {
    let pool;
    switch (mode) {
      case 'due': pool = words.filter((w) => w.status === 'learning' && isDue(w)); break;
      case 'hard': pool = words.filter((w) => w.difficulty === 'hard'); break;
      default: pool = words.filter((w) => w.status === 'learning');
    }
    // Shuffle
    return [...pool].sort(() => Math.random() - 0.5);
  }, [words, mode, started]);

  const current = deck[index];
  const progress = deck.length > 0 ? ((index) / deck.length) * 100 : 0;

  const handleFlip = () => setFlipped((f) => !f);

  const handleRate = useCallback((quality) => {
    if (!current) return;
    reviewWord(current.id, quality);
    setSessionResults((prev) => [...prev, { word: current.word, quality }]);
    setFlipped(false);
    if (index + 1 >= deck.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  }, [current, index, deck.length, reviewWord]);

  const restart = () => {
    setIndex(0);
    setFlipped(false);
    setSessionResults([]);
    setDone(false);
    setStarted((s) => !s); // rememo deck
  };

  if (!started) {
    const dueCount = words.filter((w) => w.status === 'learning' && isDue(w)).length;
    const hardCount = words.filter((w) => w.difficulty === 'hard').length;
    const learningCount = words.filter((w) => w.status === 'learning').length;

    return (
      <div className="animate-fade-in max-w-lg mx-auto pt-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Layers size={28} className="text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Flashcards</h1>
          <p className="text-gray-500">Review your vocabulary with spaced repetition</p>
        </div>

        <div className="card p-5 mb-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Choose your deck</h2>
          <div className="space-y-2">
            {[
              { val: 'due', label: 'Due for Review', count: dueCount, desc: 'Words scheduled for today', badge: dueCount > 0 ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-500' },
              { val: 'all', label: 'All Learning', count: learningCount, desc: 'All words you\'re still learning', badge: 'bg-blue-50 text-blue-600' },
              { val: 'hard', label: 'Hard Words', count: hardCount, desc: 'Only words marked as hard', badge: 'bg-orange-50 text-orange-600' },
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setMode(opt.val)}
                className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-left transition-all ${
                  mode === opt.val
                    ? 'border-primary-400 bg-primary-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div>
                  <p className={`text-sm font-medium ${mode === opt.val ? 'text-primary-700' : 'text-gray-900'}`}>{opt.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                </div>
                <span className={`badge ${opt.badge} font-semibold`}>{opt.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5 mb-5">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Card front shows</h2>
          <div className="grid grid-cols-2 gap-2">
            {[
              { val: 'word', label: 'The Word', desc: 'You recall the definition' },
              { val: 'definition', label: 'The Definition', desc: 'You recall the word' },
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setFront(opt.val)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  front === opt.val
                    ? 'border-primary-400 bg-primary-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <p className={`text-sm font-medium ${front === opt.val ? 'text-primary-700' : 'text-gray-900'}`}>{opt.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {deck.length === 0 ? (
          <div className="card p-6 text-center">
            <p className="text-gray-500 mb-4">No words in this deck.</p>
            {mode === 'due' && <p className="text-sm text-gray-400">Try "All Learning" to review anyway.</p>}
          </div>
        ) : (
          <button
            onClick={() => setStarted(true)}
            className="btn-primary w-full justify-center py-3 text-base"
          >
            <Layers size={18} />
            Start Session ({deck.length} cards)
          </button>
        )}
      </div>
    );
  }

  if (done) {
    const correct = sessionResults.filter((r) => r.quality >= 3).length;
    const total = sessionResults.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <div className="animate-fade-in max-w-lg mx-auto pt-8 text-center">
        <div className="card p-8 mb-6">
          <div className="text-5xl mb-4">{pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '📚'}</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Session Complete!</h1>
          <p className="text-gray-500 mb-6">{total} cards reviewed</p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-emerald-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-emerald-700">{correct}</p>
              <p className="text-xs text-emerald-600 mt-0.5">Correct</p>
            </div>
            <div className="bg-red-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-red-700">{total - correct}</p>
              <p className="text-xs text-red-600 mt-0.5">Missed</p>
            </div>
            <div className="bg-primary-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-primary-700">{pct}%</p>
              <p className="text-xs text-primary-600 mt-0.5">Score</p>
            </div>
          </div>

          {sessionResults.some((r) => r.quality < 3) && (
            <div className="text-left mb-5">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Missed words</p>
              <div className="flex flex-wrap gap-1.5">
                {sessionResults.filter((r) => r.quality < 3).map((r, i) => (
                  <span key={i} className="tag bg-red-50 text-red-700">{r.word}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-center">
          <button onClick={restart} className="btn-primary">
            <RotateCcw size={15} />
            Study Again
          </button>
          <button onClick={() => setStarted(false)} className="btn-secondary">
            <Settings2 size={15} />
            Change Deck
          </button>
          <Link to="/" className="btn-secondary">Back to Dashboard</Link>
        </div>
      </div>
    );
  }

  if (!current) return null;

  const frontContent = front === 'word'
    ? { main: current.word, sub: current.partOfSpeech }
    : { main: current.definition, sub: 'What is this word?' };

  const backContent = front === 'word'
    ? {
        main: current.definition,
        example: current.exampleSentence,
        synonyms: current.synonyms,
        translation: current.translation,
        translationLanguage: current.translationLanguage,
      }
    : {
        main: current.word,
        example: current.exampleSentence,
        synonyms: current.synonyms,
        translation: current.translation,
        translationLanguage: current.translationLanguage,
      };

  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={() => setStarted(false)} className="btn-ghost">
          <ChevronLeft size={16} />
          End session
        </button>
        <span className="text-sm text-gray-500 font-medium">
          {index + 1} / {deck.length}
        </span>
        <button onClick={() => setFlipped(false)} className="btn-ghost text-xs">
          {flipped ? 'Hide answer' : ''}
        </button>
      </div>

      {/* Progress */}
      <div className="w-full h-1.5 bg-gray-100 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-primary-600 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Flip card */}
      <div className="flip-container mb-8" onClick={handleFlip}>
        <div className={`flip-card relative w-full cursor-pointer ${flipped ? 'flipped' : ''}`}
          style={{ height: '280px' }}>

          {/* Front */}
          <div className="flip-card-front absolute inset-0 card flex flex-col items-center justify-center p-8 select-none">
            <div className="text-center">
              {frontContent.sub && (
                <p className="text-xs font-medium text-gray-400 uppercase tracking-widest mb-3">{frontContent.sub}</p>
              )}
              <p className={`font-semibold text-gray-900 ${front === 'word' ? 'text-4xl' : 'text-xl leading-relaxed'}`}>
                {frontContent.main}
              </p>
              <p className="text-xs text-gray-400 mt-6 flex items-center gap-1">
                <Eye size={12} /> Click to reveal answer
              </p>
            </div>
            {/* difficulty badge */}
            <div className="absolute top-4 right-4">
              <span className={`badge-${current.difficulty || 'easy'}`}>{current.difficulty}</span>
            </div>
          </div>

          {/* Back */}
          <div className="flip-card-back absolute inset-0 card bg-primary-50 border-primary-200 flex flex-col items-center justify-center p-8 select-none overflow-y-auto">
            <div className="text-center w-full">
              <p className={`font-semibold text-primary-900 mb-3 ${front !== 'word' ? 'text-4xl' : 'text-xl leading-relaxed'}`}>
                {backContent.main}
              </p>
              {backContent.example && (
                <p className="text-sm text-primary-700 italic mb-3">"{backContent.example}"</p>
              )}
              {backContent.synonyms?.length > 0 && (
                <div className="flex flex-wrap gap-1 justify-center mb-2">
                  {backContent.synonyms.slice(0, 4).map((s) => (
                    <span key={s} className="tag bg-primary-100 text-primary-700">{s}</span>
                  ))}
                </div>
              )}
              {backContent.translation && (
                <p className={`text-sm text-primary-600 mt-2 ${backContent.translationLanguage === 'arabic' ? 'arabic-text' : ''}`}>
                  {backContent.translationLanguage === 'arabic' ? '🇸🇦' : '🇫🇷'} {backContent.translation}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Rating buttons — only show after flip */}
      {flipped ? (
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide text-center mb-3">How well did you know this?</p>
          <div className="grid grid-cols-5 gap-2">
            {RATING_BUTTONS.map((btn) => (
              <button
                key={btn.quality}
                onClick={() => handleRate(btn.quality)}
                className={`flex flex-col items-center py-2.5 px-1 rounded-xl border text-xs font-medium transition-all active:scale-95 ${btn.color}`}
              >
                <span className="text-xs font-semibold">{btn.label}</span>
                <span className="text-xs opacity-70 mt-0.5 hidden sm:block">{btn.desc}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center">
          <button onClick={handleFlip} className="btn-primary px-8">
            <Eye size={16} />
            Reveal Answer
          </button>
        </div>
      )}
    </div>
  );
}
