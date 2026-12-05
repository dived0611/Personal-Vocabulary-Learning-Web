import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { format, subDays, isWithinInterval, startOfDay, endOfDay, isThisWeek, isThisMonth } from 'date-fns';
import { Download, BookMarked, PlusCircle } from 'lucide-react';
import { exportToPDF } from '../utils/exportPDF';
import { exportToExcel } from '../utils/exportExcel';
import EmptyState from '../components/EmptyState';

function MiniBar({ value, max, color = 'bg-primary-500' }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
      <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

function DonutChart({ segments, size = 120 }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0);
  if (total === 0) return <div className="w-28 h-28 rounded-full bg-gray-100 flex items-center justify-center text-xs text-gray-400">No data</div>;

  let offset = 0;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {segments.map((seg, i) => {
        const pct = seg.value / total;
        const dash = pct * circumference;
        const gap = circumference - dash;
        const rotation = -90 + (offset / total) * 360;
        offset += seg.value;
        return (
          <circle
            key={i}
            cx="50" cy="50" r={radius}
            fill="transparent"
            stroke={seg.color}
            strokeWidth="20"
            strokeDasharray={`${dash} ${gap}`}
            strokeDashoffset={0}
            transform={`rotate(${rotation} 50 50)`}
          />
        );
      })}
      <circle cx="50" cy="50" r="30" fill="white" />
      <text x="50" y="47" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#111827">{total}</text>
      <text x="50" y="58" textAnchor="middle" fontSize="7" fill="#6b7280">words</text>
    </svg>
  );
}

export default function Statistics() {
  const { words } = useStore();

  const stats = useMemo(() => {
    const total = words.length;
    const learned = words.filter((w) => w.status === 'learned').length;
    const learning = words.filter((w) => w.status === 'learning').length;

    // By difficulty
    const byDifficulty = {
      easy: words.filter((w) => w.difficulty === 'easy').length,
      medium: words.filter((w) => w.difficulty === 'medium').length,
      hard: words.filter((w) => w.difficulty === 'hard').length,
    };

    // By part of speech
    const posCounts = {};
    words.forEach((w) => {
      const pos = w.partOfSpeech || 'other';
      posCounts[pos] = (posCounts[pos] || 0) + 1;
    });

    // By source
    const sourceCounts = {};
    words.forEach((w) => {
      if (w.source) sourceCounts[w.source] = (sourceCounts[w.source] || 0) + 1;
    });

    // Added this week / month / today
    const addedToday = words.filter((w) => w.dateAdded && isWithinInterval(new Date(w.dateAdded), {
      start: startOfDay(new Date()), end: endOfDay(new Date()),
    })).length;
    const addedThisWeek = words.filter((w) => w.dateAdded && isThisWeek(new Date(w.dateAdded), { weekStartsOn: 1 })).length;
    const addedThisMonth = words.filter((w) => w.dateAdded && isThisMonth(new Date(w.dateAdded))).length;

    // Daily additions (last 14 days)
    const dailyMap = {};
    for (let i = 13; i >= 0; i--) {
      const d = format(subDays(new Date(), i), 'MMM d');
      dailyMap[d] = 0;
    }
    words.forEach((w) => {
      if (w.dateAdded) {
        const d = format(new Date(w.dateAdded), 'MMM d');
        if (d in dailyMap) dailyMap[d]++;
      }
    });
    const dailyData = Object.entries(dailyMap).map(([date, count]) => ({ date, count }));
    const maxDaily = Math.max(...dailyData.map((d) => d.count), 1);

    // Translation language breakdown
    const arabic = words.filter((w) => w.translationLanguage === 'arabic' && w.translation).length;
    const french = words.filter((w) => w.translationLanguage === 'french' && w.translation).length;

    return {
      total, learned, learning, byDifficulty, posCounts, sourceCounts,
      addedToday, addedThisWeek, addedThisMonth, dailyData, maxDaily, arabic, french,
    };
  }, [words]);

  if (words.length === 0) {
    return (
      <EmptyState
        icon={BookMarked}
        title="No statistics yet"
        description="Add some words to see your learning statistics."
        action={<Link to="/words/add" className="btn-primary"><PlusCircle size={15} /> Add a word</Link>}
      />
    );
  }

  const posColors = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Statistics</h1>
          <p className="page-subtitle">Your vocabulary learning progress</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => exportToPDF(words)} className="btn-secondary">
            <Download size={15} />
            PDF
          </button>
          <button onClick={() => exportToExcel(words)} className="btn-secondary">
            <Download size={15} />
            Excel
          </button>
        </div>
      </div>

      {/* Top stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Words', value: stats.total, sub: '', color: 'text-primary-600' },
          { label: 'Learned', value: stats.learned, sub: `${stats.total > 0 ? Math.round(stats.learned / stats.total * 100) : 0}%`, color: 'text-emerald-600' },
          { label: 'Added This Week', value: stats.addedThisWeek, sub: `${stats.addedToday} today`, color: 'text-amber-600' },
          { label: 'This Month', value: stats.addedThisMonth, sub: 'words added', color: 'text-blue-600' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-gray-500 mb-1">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
            {s.sub && <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>}
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-5 mb-5">
        {/* Status donut */}
        <div className="card p-5">
          <h2 className="section-title">Learning Status</h2>
          <div className="flex items-center gap-6">
            <DonutChart
              segments={[
                { value: stats.learned, color: '#10b981' },
                { value: stats.learning, color: '#6366f1' },
              ]}
            />
            <div className="space-y-2.5 flex-1">
              {[
                { label: 'Learned', value: stats.learned, color: 'bg-emerald-500' },
                { label: 'Learning', value: stats.learning, color: 'bg-primary-500' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${s.color}`} />
                      {s.label}
                    </span>
                    <span className="font-semibold text-gray-900">{s.value}</span>
                  </div>
                  <MiniBar value={s.value} max={stats.total} color={s.color} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Difficulty donut */}
        <div className="card p-5">
          <h2 className="section-title">Difficulty Breakdown</h2>
          <div className="flex items-center gap-6">
            <DonutChart
              segments={[
                { value: stats.byDifficulty.easy, color: '#10b981' },
                { value: stats.byDifficulty.medium, color: '#f59e0b' },
                { value: stats.byDifficulty.hard, color: '#ef4444' },
              ]}
            />
            <div className="space-y-2.5 flex-1">
              {[
                { label: 'Easy', value: stats.byDifficulty.easy, color: 'bg-emerald-500' },
                { label: 'Medium', value: stats.byDifficulty.medium, color: 'bg-amber-500' },
                { label: 'Hard', value: stats.byDifficulty.hard, color: 'bg-red-500' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${s.color}`} />
                      {s.label}
                    </span>
                    <span className="font-semibold text-gray-900">{s.value}</span>
                  </div>
                  <MiniBar value={s.value} max={stats.total} color={s.color} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Translations */}
        <div className="card p-5">
          <h2 className="section-title">Translations Added</h2>
          <div className="space-y-4 mt-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">🇸🇦 Arabic</span>
                <span className="font-semibold text-gray-900">{stats.arabic}</span>
              </div>
              <MiniBar value={stats.arabic} max={stats.total} color="bg-green-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">🇫🇷 French</span>
                <span className="font-semibold text-gray-900">{stats.french}</span>
              </div>
              <MiniBar value={stats.french} max={stats.total} color="bg-blue-500" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-gray-600">No translation</span>
                <span className="font-semibold text-gray-900">{stats.total - stats.arabic - stats.french}</span>
              </div>
              <MiniBar value={stats.total - stats.arabic - stats.french} max={stats.total} color="bg-gray-300" />
            </div>
          </div>
        </div>
      </div>

      {/* Daily activity chart */}
      <div className="card p-5 mb-5">
        <h2 className="section-title">Words Added — Last 14 Days</h2>
        <div className="flex items-end gap-1.5 h-28">
          {stats.dailyData.map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                {d.date}: {d.count} word{d.count !== 1 ? 's' : ''}
              </div>
              <div
                className="w-full bg-primary-500 rounded-t-sm transition-all duration-500 hover:bg-primary-600 min-h-[2px]"
                style={{ height: `${(d.count / stats.maxDaily) * 100}%` }}
              />
              <span className="text-xs text-gray-400 rotate-45 origin-left" style={{ fontSize: '9px' }}>
                {d.date.split(' ')[1]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Parts of speech */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="card p-5">
          <h2 className="section-title">Parts of Speech</h2>
          <div className="space-y-2.5">
            {Object.entries(stats.posCounts)
              .sort((a, b) => b[1] - a[1])
              .map(([pos, count], i) => (
                <div key={pos}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700 capitalize">{pos}</span>
                    <span className="font-semibold text-gray-900">{count}</span>
                  </div>
                  <MiniBar value={count} max={stats.total} color={`bg-[${posColors[i % posColors.length]}]`} />
                </div>
              ))}
          </div>
        </div>

        {/* Top sources */}
        <div className="card p-5">
          <h2 className="section-title">Word Sources</h2>
          {Object.keys(stats.sourceCounts).length === 0 ? (
            <p className="text-sm text-gray-400">No source data yet. Add where you found each word.</p>
          ) : (
            <div className="space-y-2.5">
              {Object.entries(stats.sourceCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 8)
                .map(([source, count]) => (
                  <div key={source}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-700 truncate">{source}</span>
                      <span className="font-semibold text-gray-900 ml-2">{count}</span>
                    </div>
                    <MiniBar value={count} max={Math.max(...Object.values(stats.sourceCounts))} color="bg-indigo-400" />
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
