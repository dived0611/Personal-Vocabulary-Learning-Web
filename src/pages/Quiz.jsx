import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HelpCircle, ChevronLeft, RotateCcw, Settings2, Check, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { isDue } from '../utils/spacedRepetition';
import EmptyState from '../components/EmptyState';

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function generateQuestion(word, allWords, questionType) {
  const distractors = shuffle(allWords.filter((w) => w.id !== word.id)).slice(0, 3);

  if (questionType === 'word_to_def') {
    return {
      prompt: word.word,
      promptLabel: 'What is the definition of:',
      answer: word.definition,
      options: shuffle([word.definition, ...distractors.map((d) => d.definition)]),
      explanation: word.exampleSentence,
      word,
    };
  } else if (questionType === 'def_to_word') {
    return {
      prompt: word.definition,
      promptLabel: 'Which word matches this definition:',
      answer: word.word,
      options: shuffle([word.word, ...distractors.map((d) => d.word)]),
      explanation: word.exampleSentence,
      word,
    };
  } else if (questionType === 'translation') {
    return {
      prompt: word.word,
      promptLabel: `What is the ${word.translationLanguage || ''} translation of:`,
      answer: word.translation,
      options: shuffle([
        word.translation,
        ...shuffle(allWords.filter((w) => w.id !== word.id && w.translation)).slice(0, 3).map((w) => w.translation),
      ]).filter(Boolean),
      explanation: word.definition,
      word,
    };
  }
}

export default function Quiz() {
  const { words, reviewWord } = useStore();
  const [mode, setMode] = useState('due'); // 'due' | 'all' | 'hard'
  const [questionType, setQuestionType] = useState('word_to_def');
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [results, setResults] = useState([]);
  const [done, setDone] = useState(false);

  const pool = useMemo(() => {
    switch (mode) {
      case 'due': return words.filter((w) => w.status === 'learning' && isDue(w));
      case 'hard': return words.filter((w) => w.difficulty === 'hard');
      default: return words;
    }
  }, [words, mode]);

  const quizWords = useMemo(() => {
    if (!started) return [];
    // Filter: need definition or translation based on question type
    let eligible = pool;
    if (questionType === 'translation') eligible = pool.filter((w) => w.translation);
    return shuffle(eligible).slice(0, 20); // max 20 questions
  }, [pool, questionType, started]);

  const question = useMemo(() => {
    if (!started || quizWords.length === 0 || index >= quizWords.length) return null;
    return generateQuestion(quizWords[index], words, questionType);
  }, [quizWords, index, questionType, started, words]);

  const handleAnswer = useCallback((option) => {
    if (answered) return;
    setSelected(option);
    setAnswered(true);
    const correct = option === question.answer;
    reviewWord(question.word.id, correct ? 4 : 1);
    setResults((prev) => [...prev, { word: question.word.word, correct, selected: option, correct_answer: question.answer }]);
  }, [answered, question, reviewWord]);

  const handleNext = () => {
    setSelected(null);
    setAnswered(false);
    if (index + 1 >= quizWords.length) {
      setDone(true);
    } else {
      setIndex((i) => i + 1);
    }
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setAnswered(false);
    setResults([]);
    setDone(false);
    setStarted((s) => !s);
  };

  // Setup screen
  if (!started) {
    const counts = {
      due: words.filter((w) => w.status === 'learning' && isDue(w)).length,
      all: words.length,
      hard: words.filter((w) => w.difficulty === 'hard').length,
    };

    return (
      <div className="animate-fade-in max-w-lg mx-auto pt-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <HelpCircle size={28} className="text-primary-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Quiz Mode</h1>
          <p className="text-gray-500">Test yourself with multiple choice questions</p>
        </div>

        <div className="card p-5 mb-4">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Word pool</h2>
          <div className="space-y-2">
            {[
              { val: 'due', label: 'Due for Review', count: counts.due },
              { val: 'all', label: 'All Words', count: counts.all },
              { val: 'hard', label: 'Hard Words', count: counts.hard },
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setMode(opt.val)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all ${
                  mode === opt.val ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <span className={`text-sm font-medium ${mode === opt.val ? 'text-primary-700' : 'text-gray-900'}`}>
                  {opt.label}
                </span>
                <span className="badge bg-gray-100 text-gray-600 font-semibold">{opt.count}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card p-5 mb-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-3">Question type</h2>
          <div className="space-y-2">
            {[
              { val: 'word_to_def', label: 'Word → Definition', desc: 'See the word, pick the right definition' },
              { val: 'def_to_word', label: 'Definition → Word', desc: 'See the definition, pick the right word' },
              { val: 'translation', label: 'Word → Translation', desc: 'See the word, pick the correct translation' },
            ].map((opt) => (
              <button
                key={opt.val}
                onClick={() => setQuestionType(opt.val)}
                className={`w-full flex items-start justify-between p-3 rounded-xl border text-left transition-all ${
                  questionType === opt.val ? 'border-primary-400 bg-primary-50' : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div>
                  <p className={`text-sm font-medium ${questionType === opt.val ? 'text-primary-700' : 'text-gray-900'}`}>{opt.label}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {pool.length < 2 ? (
          <div className="card p-5 text-center text-sm text-gray-500">
            <p>Not enough words in this pool.</p>
            <p className="text-xs mt-1 text-gray-400">You need at least 2 words to start a quiz.</p>
          </div>
        ) : (
          <button onClick={() => setStarted(true)} className="btn-primary w-full justify-center py-3 text-base">
            <HelpCircle size={18} />
            Start Quiz ({Math.min(pool.length, 20)} questions)
          </button>
        )}
      </div>
    );
  }

  // Done screen
  if (done) {
    const correct = results.filter((r) => r.correct).length;
    const total = results.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

    return (
      <div className="animate-fade-in max-w-lg mx-auto pt-8 text-center">
        <div className="card p-8 mb-6">
          <div className="text-5xl mb-4">{pct >= 80 ? '🏆' : pct >= 60 ? '👏' : '💪'}</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Quiz Complete!</h1>
          <p className="text-gray-500 mb-6">{total} questions answered</p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-emerald-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-emerald-700">{correct}</p>
              <p className="text-xs text-emerald-600">Correct</p>
            </div>
            <div className="bg-red-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-red-700">{total - correct}</p>
              <p className="text-xs text-red-600">Wrong</p>
            </div>
            <div className="bg-primary-50 rounded-xl p-3">
              <p className="text-2xl font-bold text-primary-700">{pct}%</p>
              <p className="text-xs text-primary-600">Score</p>
            </div>
          </div>

          {results.some((r) => !r.correct) && (
            <div className="text-left mb-5">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Review these</p>
              <div className="space-y-1.5">
                {results.filter((r) => !r.correct).map((r, i) => (
                  <div key={i} className="text-sm bg-red-50 rounded-lg px-3 py-2">
                    <span className="font-medium text-gray-900">{r.word}</span>
                    <span className="text-gray-400"> → </span>
                    <span className="text-emerald-700">{r.correct_answer}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={restart} className="btn-primary">
            <RotateCcw size={15} />
            Try Again
          </button>
          <button onClick={() => setStarted(false)} className="btn-secondary">
            <Settings2 size={15} />
            Change Settings
          </button>
          <Link to="/" className="btn-secondary">Dashboard</Link>
        </div>
      </div>
    );
  }

  if (!question) return null;

  const progress = quizWords.length > 0 ? (index / quizWords.length) * 100 : 0;

  return (
    <div className="animate-fade-in max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setStarted(false)} className="btn-ghost">
          <ChevronLeft size={16} />
          End quiz
        </button>
        <span className="text-sm text-gray-500 font-medium">
          Question {index + 1} of {quizWords.length}
        </span>
        <div className="w-16 text-right">
          <span className="text-xs text-emerald-600 font-medium">
            {results.filter((r) => r.correct).length} ✓
          </span>
        </div>
      </div>

      {/* Progress */}
      <div className="w-full h-1.5 bg-gray-100 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-primary-600 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Question */}
      <div className="card p-6 mb-5">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-3">{question.promptLabel}</p>
        <p className={`font-semibold text-gray-900 ${questionType === 'word_to_def' && front !== 'definition' ? 'text-3xl' : 'text-xl leading-relaxed'}`}>
          {question.prompt}
        </p>
        {question.word.partOfSpeech && questionType === 'word_to_def' && (
          <span className="badge bg-blue-50 text-blue-700 mt-2">{question.word.partOfSpeech}</span>
        )}
      </div>

      {/* Options */}
      <div className="space-y-2.5 mb-6">
        {question.options.map((opt, i) => {
          let style = 'bg-white border-gray-200 text-gray-800 hover:border-primary-300 hover:bg-primary-50';
          if (answered) {
            if (opt === question.answer) {
              style = 'bg-emerald-50 border-emerald-400 text-emerald-800';
            } else if (opt === selected && opt !== question.answer) {
              style = 'bg-red-50 border-red-400 text-red-800';
            } else {
              style = 'bg-white border-gray-100 text-gray-400 opacity-60';
            }
          }

          return (
            <button
              key={i}
              onClick={() => handleAnswer(opt)}
              disabled={answered}
              className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center gap-3 ${style}`}
            >
              <span className={`flex-shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold ${
                answered && opt === question.answer ? 'bg-emerald-500 border-emerald-500 text-white' :
                answered && opt === selected && opt !== question.answer ? 'bg-red-500 border-red-500 text-white' :
                'border-current text-current'
              }`}>
                {answered && opt === question.answer ? <Check size={12} /> :
                 answered && opt === selected && opt !== question.answer ? <X size={12} /> :
                 String.fromCharCode(65 + i)}
              </span>
              <span className="text-sm leading-relaxed">{opt}</span>
            </button>
          );
        })}
      </div>

      {/* Explanation + Next button */}
      {answered && (
        <div className="animate-slide-up">
          {question.explanation && (
            <div className={`rounded-xl p-4 mb-4 ${selected === question.answer ? 'bg-emerald-50 border border-emerald-200' : 'bg-red-50 border border-red-200'}`}>
              <p className="text-xs font-medium text-gray-500 uppercase mb-1">
                {selected === question.answer ? '✓ Correct!' : '✗ Incorrect'}
              </p>
              {selected !== question.answer && (
                <p className="text-sm text-gray-700 mb-1">
                  <span className="font-medium">Correct answer:</span> {question.answer}
                </p>
              )}
              {question.explanation && (
                <p className="text-sm text-gray-600 italic">"{question.explanation}"</p>
              )}
            </div>
          )}
          <button onClick={handleNext} className="btn-primary w-full justify-center py-3">
            {index + 1 >= quizWords.length ? 'See Results' : 'Next Question →'}
          </button>
        </div>
      )}
    </div>
  );
}
