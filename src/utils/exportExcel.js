import * as XLSX from 'xlsx';
import { format } from 'date-fns';

export function exportToExcel(words) {
  const rows = words.map((w) => ({
    Word: w.word,
    'Part of Speech': w.partOfSpeech || '',
    Difficulty: w.difficulty || '',
    Status: w.status || '',
    Definition: w.definition || '',
    Synonyms: w.synonyms?.join(', ') || '',
    Antonyms: w.antonyms?.join(', ') || '',
    'Example Sentence': w.exampleSentence || '',
    'Word Family': w.wordFamily?.join(', ') || '',
    Translation: w.translation || '',
    'Translation Language': w.translationLanguage || '',
    Source: w.source || '',
    Notes: w.notes || '',
    'Date Added': w.dateAdded ? format(new Date(w.dateAdded), 'yyyy-MM-dd') : '',
    'Last Reviewed': w.lastReviewDate ? format(new Date(w.lastReviewDate), 'yyyy-MM-dd') : '',
    'Review Interval (days)': w.interval || 0,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);

  // Column widths
  const colWidths = [15, 14, 10, 10, 50, 30, 30, 50, 30, 30, 18, 20, 40, 12, 12, 18];
  ws['!cols'] = colWidths.map((w) => ({ wch: w }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Vocabulary');

  // Stats sheet
  const stats = [
    ['Lexara Vocabulary Export', ''],
    ['Exported', format(new Date(), 'MMMM d, yyyy')],
    ['Total Words', words.length],
    ['Learned', words.filter((w) => w.status === 'learned').length],
    ['Still Learning', words.filter((w) => w.status === 'learning').length],
    ['Easy', words.filter((w) => w.difficulty === 'easy').length],
    ['Medium', words.filter((w) => w.difficulty === 'medium').length],
    ['Hard', words.filter((w) => w.difficulty === 'hard').length],
  ];
  const wsStats = XLSX.utils.aoa_to_sheet(stats);
  wsStats['!cols'] = [{ wch: 20 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(wb, wsStats, 'Summary');

  XLSX.writeFile(wb, `lexara-vocabulary-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
}
