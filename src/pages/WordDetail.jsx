import { useParams, Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, ChevronLeft, CheckCircle, Circle, Calendar, BookOpen, Hash, Globe } from 'lucide-react';
import { useStore } from '../store/useStore';
import { format } from 'date-fns';
import { getDaysUntilReview } from '../utils/spacedRepetition';

export default function WordDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { words, deleteWord, toggleStatus } = useStore();
  const word = words.find((w) => w.id === id);

  if (!word) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500">Word not found.</p>
        <Link to="/words" className="btn-primary mt-4 inline-flex">Back to words</Link>
      </div>
    );
  }

  const handleDelete = () => {
    if (window.confirm(`Delete "${word.word}"? This cannot be undone.`)) {
      deleteWord(id);
      navigate('/words');
    }
  };

  const daysUntil = getDaysUntilReview(word);

  return (
    <div className="animate-fade-in max-w-2xl">
      {/* Back + actions */}
      <div className="flex items-center justify-between mb-6">
        <Link to="/words" className="btn-ghost">
          <ChevronLeft size={16} />
          Back to words
        </Link>
        <div className="flex gap-2">
          <button onClick={() => toggleStatus(word.id)} className="btn-secondary">
            {word.status === 'learned'
              ? <><CheckCircle size={15} className="text-emerald-600" /> Learned</>
              : <><Circle size={15} /> Mark learned</>}
          </button>
          <Link to={`/words/${id}/edit`} className="btn-secondary">
            <Edit2 size={15} />
            Edit
          </Link>
          <button onClick={handleDelete} className="btn-danger">
            <Trash2 size={15} />
            Delete
          </button>
        </div>
      </div>

      {/* Main card */}
      <div className="card p-6 mb-4">
        {/* Word heading */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">{word.word}</h1>
            <div className="flex flex-wrap gap-2">
              {word.partOfSpeech && (
                <span className="badge bg-blue-50 text-blue-700">{word.partOfSpeech}</span>
              )}
              {word.difficulty && (
                <span className={`badge-${word.difficulty}`}>{word.difficulty}</span>
              )}
              <span className={`badge-${word.status}`}>
                {word.status === 'learned' ? '✓ Learned' : 'Learning'}
              </span>
            </div>
          </div>
        </div>

        {/* Definition */}
        {word.definition && (
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Definition</p>
            <p className="text-gray-800 leading-relaxed">{word.definition}</p>
          </div>
        )}

        {/* Example */}
        {word.exampleSentence && (
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Example Sentence</p>
            <blockquote className="border-l-3 border-primary-300 pl-4 italic text-gray-700">
              "{word.exampleSentence}"
            </blockquote>
          </div>
        )}

        {/* Synonyms + Antonyms */}
        {(word.synonyms?.length > 0 || word.antonyms?.length > 0) && (
          <div className="grid sm:grid-cols-2 gap-4 mb-5">
            {word.synonyms?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Synonyms</p>
                <div className="flex flex-wrap gap-1.5">
                  {word.synonyms.map((s) => (
                    <span key={s} className="tag">{s}</span>
                  ))}
                </div>
              </div>
            )}
            {word.antonyms?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Antonyms</p>
                <div className="flex flex-wrap gap-1.5">
                  {word.antonyms.map((a) => (
                    <span key={a} className="tag">{a}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Word family */}
        {word.wordFamily?.length > 0 && (
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Word Family</p>
            <div className="flex flex-wrap gap-1.5">
              {word.wordFamily.map((w) => (
                <span key={w} className="tag">{w}</span>
              ))}
            </div>
          </div>
        )}

        {/* Translation */}
        {word.translation && (
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">
              Translation ({word.translationLanguage || 'unknown'})
            </p>
            <p className={`text-gray-800 text-lg ${word.translationLanguage === 'arabic' ? 'arabic-text' : ''}`}>
              {word.translation}
            </p>
          </div>
        )}

        {/* Source */}
        {word.source && (
          <div className="mb-5">
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Found In</p>
            <p className="text-gray-700 flex items-center gap-1.5">
              <BookOpen size={14} className="text-gray-400" />
              {word.source}
            </p>
          </div>
        )}

        {/* Notes */}
        {word.notes && (
          <div>
            <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1.5">Notes</p>
            <p className="text-gray-700 text-sm bg-gray-50 rounded-lg p-3">{word.notes}</p>
          </div>
        )}
      </div>

      {/* Meta info */}
      <div className="card p-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Date Added</p>
            <p className="font-medium text-gray-700">
              {word.dateAdded ? format(new Date(word.dateAdded), 'MMM d, yyyy') : 'Unknown'}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Review Interval</p>
            <p className="font-medium text-gray-700">{word.interval || 0} days</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Next Review</p>
            <p className="font-medium text-gray-700">
              {daysUntil <= 0 ? 'Due now' : daysUntil === 1 ? 'Tomorrow' : `In ${daysUntil} days`}
            </p>
          </div>
          {word.lastReviewDate && (
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Last Reviewed</p>
              <p className="font-medium text-gray-700">
                {format(new Date(word.lastReviewDate), 'MMM d, yyyy')}
              </p>
            </div>
          )}
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Repetitions</p>
            <p className="font-medium text-gray-700">{word.repetitions || 0}</p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Ease Factor</p>
            <p className="font-medium text-gray-700">{(word.easeFactor || 2.5).toFixed(2)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
