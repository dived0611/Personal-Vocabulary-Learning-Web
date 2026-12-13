import { Link } from 'react-router-dom';
import { Edit2, Trash2, CheckCircle, Circle, ChevronRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { getDaysUntilReview } from '../utils/spacedRepetition';

const posColors = {
  noun: 'bg-blue-50 text-blue-700',
  verb: 'bg-purple-50 text-purple-700',
  adjective: 'bg-orange-50 text-orange-700',
  adverb: 'bg-teal-50 text-teal-700',
  preposition: 'bg-pink-50 text-pink-700',
  conjunction: 'bg-indigo-50 text-indigo-700',
  pronoun: 'bg-cyan-50 text-cyan-700',
  interjection: 'bg-rose-50 text-rose-700',
  other: 'bg-gray-100 text-gray-700',
};

export default function WordCard({ word, onDelete }) {
  const toggleStatus = useStore((s) => s.toggleStatus);
  const daysUntil = getDaysUntilReview(word);

  return (
    <div className="card p-4 hover:shadow-md transition-shadow duration-200 group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {/* Word + badges */}
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <Link
              to={`/words/${word.id}`}
              className="text-base font-semibold text-gray-900 hover:text-primary-600 transition-colors"
            >
              {word.word}
            </Link>
            {word.partOfSpeech && (
              <span className={`badge text-xs ${posColors[word.partOfSpeech] || posColors.other}`}>
                {word.partOfSpeech}
              </span>
            )}
            {word.topic && (
              <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600 border border-indigo-100">
                {word.topic}
              </span>
            )}
            {word.difficulty && (
              <span className={`badge-${word.difficulty}`}>
                {word.difficulty}
              </span>
            )}
            <span className={`badge-${word.status}`}>
              {word.status === 'learned' ? '✓ Learned' : 'Learning'}
            </span>
          </div>

          {/* Definition */}
          {word.definition && (
            <p className="text-sm text-gray-600 line-clamp-2 mb-2">{word.definition}</p>
          )}

          {/* Translation */}
          {word.translation && (
            <p className="text-sm text-gray-500">
              <span className="font-medium text-gray-700">
                {word.translationLanguage === 'arabic' ? '🇸🇦' : '🇫🇷'}{' '}
              </span>
              <span className={word.translationLanguage === 'arabic' ? 'arabic-text' : ''}>
                {word.translation}
              </span>
            </p>
          )}

          {/* Tags */}
          {word.synonyms?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {word.synonyms.slice(0, 4).map((s) => (
                <span key={s} className="tag">{s}</span>
              ))}
              {word.synonyms.length > 4 && (
                <span className="tag">+{word.synonyms.length - 4}</span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={() => toggleStatus(word.id)}
            title={word.status === 'learned' ? 'Mark as learning' : 'Mark as learned'}
            className={`p-1.5 rounded-lg transition-colors ${
              word.status === 'learned'
                ? 'text-emerald-600 hover:bg-emerald-50'
                : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'
            }`}
          >
            {word.status === 'learned' ? <CheckCircle size={18} /> : <Circle size={18} />}
          </button>
          <Link
            to={`/words/${word.id}/edit`}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <Edit2 size={16} />
          </Link>
          <button
            onClick={() => onDelete(word.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-500 transition-colors"
          >
            <Trash2 size={16} />
          </button>
          <Link
            to={`/words/${word.id}`}
            className="p-1.5 rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <ChevronRight size={16} />
          </Link>
        </div>
      </div>

      {/* Review info */}
      {word.status === 'learning' && word.nextReviewDate && (
        <div className="mt-2 pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-400">
            {daysUntil <= 0
              ? '🔔 Due for review'
              : daysUntil === 1
              ? '⏰ Review tomorrow'
              : `📅 Review in ${daysUntil} days`}
            {word.interval > 0 && ` · ${word.interval}d interval`}
          </p>
        </div>
      )}
    </div>
  );
}
