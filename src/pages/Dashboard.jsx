import { Link } from 'react-router-dom';
import { BookMarked, CheckCircle, Layers, TrendingUp, PlusCircle, HelpCircle, ChevronRight, Flame } from 'lucide-react';
import { useStore } from '../store/useStore';
import { isDue } from '../utils/spacedRepetition';
import { format, isThisWeek, isToday } from 'date-fns';

function StatCard({ icon: Icon, label, value, sub, color = 'primary' }) {
  const colorMap = {
    primary: 'bg-primary-50 text-primary-600',
    green: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
  };
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colorMap[color]}`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const words = useStore((s) => s.words);

  const total = words.length;
  const learned = words.filter((w) => w.status === 'learned').length;
  const learning = words.filter((w) => w.status === 'learning').length;
  const dueWords = words.filter((w) => w.status === 'learning' && isDue(w));
  const addedThisWeek = words.filter((w) => w.dateAdded && isThisWeek(new Date(w.dateAdded), { weekStartsOn: 1 })).length;
  const addedToday = words.filter((w) => w.dateAdded && isToday(new Date(w.dateAdded))).length;
  const recentWords = [...words].sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded)).slice(0, 5);

  const learnedPct = total > 0 ? Math.round((learned / total) * 100) : 0;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          {total === 0
            ? 'Start adding words to build your vocabulary.'
            : `You have ${total} word${total !== 1 ? 's' : ''} in your collection.`}
        </p>
      </div>

      {/* Quick actions */}
      {total === 0 ? (
        <div className="card p-10 text-center mb-8">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BookMarked size={28} className="text-primary-600" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Welcome to Lexara!</h2>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            Your personal vocabulary learning companion. Start by adding your first word.
          </p>
          <Link to="/words/add" className="btn-primary">
            <PlusCircle size={16} />
            Add your first word
          </Link>
        </div>
      ) : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard icon={BookMarked} label="Total Words" value={total} sub={`+${addedToday} today`} color="primary" />
            <StatCard icon={CheckCircle} label="Learned" value={learned} sub={`${learnedPct}% of total`} color="green" />
            <StatCard icon={TrendingUp} label="This Week" value={addedThisWeek} sub="words added" color="amber" />
            <StatCard icon={Flame} label="Due Today" value={dueWords.length} sub="need review" color={dueWords.length > 0 ? 'red' : 'green'} />
          </div>

          {/* Progress bar */}
          <div className="card p-5 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Learning Progress</span>
              <span className="text-sm text-gray-500">{learned} / {total} learned</span>
            </div>
            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-600 rounded-full transition-all duration-500"
                style={{ width: `${learnedPct}%` }}
              />
            </div>
            <div className="flex justify-between mt-1.5">
              <span className="text-xs text-gray-400">{learning} still learning</span>
              <span className="text-xs text-primary-600 font-medium">{learnedPct}%</span>
            </div>
          </div>

          {/* Two columns: Due words + Recent words */}
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Due for review */}
            <div className="card">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Due for Review</h2>
                {dueWords.length > 0 && (
                  <Link to="/flashcards" className="text-xs text-primary-600 hover:underline font-medium">
                    Start session →
                  </Link>
                )}
              </div>
              {dueWords.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-400">
                  <CheckCircle size={24} className="mx-auto mb-2 text-emerald-400" />
                  All caught up! Great work.
                </div>
              ) : (
                <ul className="divide-y divide-gray-50">
                  {dueWords.slice(0, 5).map((w) => (
                    <li key={w.id}>
                      <Link
                        to={`/words/${w.id}`}
                        className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors group"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600 transition-colors">{w.word}</p>
                          <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{w.definition}</p>
                        </div>
                        <ChevronRight size={15} className="text-gray-300 group-hover:text-gray-400" />
                      </Link>
                    </li>
                  ))}
                  {dueWords.length > 5 && (
                    <li className="px-5 py-3 text-xs text-gray-400 text-center">
                      +{dueWords.length - 5} more words due
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* Recently added */}
            <div className="card">
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <h2 className="font-semibold text-gray-900">Recently Added</h2>
                <Link to="/words" className="text-xs text-primary-600 hover:underline font-medium">
                  View all →
                </Link>
              </div>
              {recentWords.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-400">No words yet.</div>
              ) : (
                <ul className="divide-y divide-gray-50">
                  {recentWords.map((w) => (
                    <li key={w.id}>
                      <Link
                        to={`/words/${w.id}`}
                        className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 transition-colors group"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-900 group-hover:text-primary-600 transition-colors">{w.word}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {w.dateAdded ? format(new Date(w.dateAdded), 'MMM d, yyyy') : ''}
                            {w.partOfSpeech && ` · ${w.partOfSpeech}`}
                          </p>
                        </div>
                        <span className={`badge-${w.difficulty || 'easy'} text-xs`}>{w.difficulty || 'easy'}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Quick action buttons */}
          <div className="flex flex-wrap gap-3 mt-6">
            <Link to="/words/add" className="btn-primary">
              <PlusCircle size={16} />
              Add Word
            </Link>
            <Link to="/flashcards" className="btn-secondary">
              <Layers size={16} />
              Flashcards {dueWords.length > 0 && `(${dueWords.length} due)`}
            </Link>
            <Link to="/quiz" className="btn-secondary">
              <HelpCircle size={16} />
              Quiz
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
