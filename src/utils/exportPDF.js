import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';

export function exportToPDF(words, filters = {}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header
  doc.setFontSize(20);
  doc.setTextColor(79, 70, 229);
  doc.text('Lexara — My Vocabulary', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(107, 114, 128);
  doc.text(`Exported on ${format(new Date(), 'MMMM d, yyyy')} · ${words.length} words`, 14, 26);

  const tableRows = words.map((w) => [
    w.word,
    w.partOfSpeech || '',
    w.difficulty || '',
    w.status || '',
    truncate(w.definition, 60),
    truncate(w.synonyms?.join(', ') || '', 40),
    truncate(w.antonyms?.join(', ') || '', 40),
    truncate(w.exampleSentence || '', 60),
    truncate(w.translation || '', 40),
    w.source || '',
    w.dateAdded ? format(new Date(w.dateAdded), 'MM/dd/yyyy') : '',
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['Word', 'POS', 'Level', 'Status', 'Definition', 'Synonyms', 'Antonyms', 'Example', 'Translation', 'Source', 'Added']],
    body: tableRows,
    styles: {
      fontSize: 8,
      cellPadding: 2,
      overflow: 'linebreak',
    },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 249, 250],
    },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 25 },
      4: { cellWidth: 50 },
      7: { cellWidth: 50 },
    },
  });

  doc.save(`lexara-vocabulary-${format(new Date(), 'yyyy-MM-dd')}.pdf`);
}

function truncate(str, len) {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '…' : str;
}
